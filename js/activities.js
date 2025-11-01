function parseTweets(runkeeper_tweets) {
	//Do not proceed if no tweets loaded
	if(runkeeper_tweets === undefined) {
		window.alert('No tweets returned');
		return;
	}
	
	tweet_array = runkeeper_tweets.map(function(tweet) {
		return new Tweet(tweet.text, tweet.created_at);
	});

	//Create a new array or manipulate tweet_array to create a graph of the number of tweets containing each type of activity.
	//Filtering only completed tweets
	const completed = tweet_array.filter(t => t.source === 'completed_event');

	//Creating data of activity counts
	const counts = {};
	completed.forEach(t => {
		const type = t.activityType || 'other';
		counts[type] = (counts[type] || 0) + 1;
	});
	const countData = Object.entries(counts).map(([activity, count]) => ({ activity, count }))
		.sort((a, b) => b.count - a.count);

	activity_vis_spec = {
	  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
	  "description": "A graph of the number of Tweets containing each type of activity.",
	  "data": {"values": countData}, 
	  //Add mark and encoding
	  "mark": "bar",
	"encoding": {
		"x": { "field": "activity", "type": "nominal", "axis": { "grid": true, "gridColor": "#ddd", "gridWidth": 1, "labelAngle": -30 } },
		"y": { "field": "count", "type": "quantitative", "axis": {"grid": true, "gridColor": "#ddd", "gridWidth": 1}}
		}
	  
	};
	vegaEmbed('#activityVis', activity_vis_spec, {actions:false});

	//Create the visualizations which group the three most-tweeted activities by the day of the week.
	//Use those visualizations to answer the questions about which activities tended to be longest and when.

	//Determining top 3 activity types
	const top3 = countData.slice(0, 3).map(d => d.activity);

	//Distances based on day of the week 
	const distData = completed
		.filter(t => top3.includes(t.activityType) && !isNaN(t.distance))
		.map(t => ({
			activity: t.activityType,
			distance: t.distance,
			day: t.time.toLocaleString(undefined, { weekday: 'short' })
		}));

	//Creating a scatter plot 
	const pointsSpec = {
		"$schema": "https://vega.github.io/schema/vega-lite/v5.json",
		"data": { "values": distData },
		"mark": "point",
		"encoding": {
			"x": { "field": "day", "type": "ordinal", "sort": ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], "axis": {"grid": true, "gridColor": "#ddd", "gridWidth": 1} },
			"y": { "field": "distance", "type": "quantitative", "axis": {"grid": true, "gridColor": "#ddd", "gridWidth": 1}},
			"color": { "field": "activity", "type": "nominal" }
		}
	};

	//Aggregating the mean bars 
	const meanSpec = {
		"$schema": "https://vega.github.io/schema/vega-lite/v5.json",
		"data": { "values": distData },
		"mark": "point",
		"encoding": {
			"x": { "field": "day", "type": "ordinal", "sort": ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], "axis": { "grid": true, "gridColor": "#ddd", "gridWidth": 1 } },
			"y": { "aggregate": "mean", "field": "distance", "type": "quantitative", "axis": { "grid": true, "gridColor": "#ddd", "gridWidth": 1 } },
			"color": { "field": "activity", "type": "nominal" }
		}
	};

	let aggregate = false;
	function renderVis() {
		vegaEmbed('#distanceVis', aggregate ? meanSpec : pointsSpec, { actions: false });
		document.getElementById('aggregate').innerText = aggregate ? 'Show points' : 'Show means';
	}

	document.getElementById('aggregate').addEventListener('click', () => {
		aggregate = !aggregate;
		renderVis();
	});

	// Filling in missing text fields
	document.getElementById('numberActivities').innerText = countData.length;

	// Gets the top three most frequent activities
	document.getElementById('firstMost').innerText = top3[0] || 'N/A';
	document.getElementById('secondMost').innerText = top3[1] || 'N/A';
	document.getElementById('thirdMost').innerText = top3[2] || 'N/A';

	// Calculating avg distance per activity type
	const averages = {};
	completed.forEach(t => {
		if (isNaN(t.distance)) return;
		const type = t.activityType;
		if (!averages[type]) averages[type] = { total: 0, count: 0 };
		averages[type].total += t.distance;
		averages[type].count++;
	});

	const avgData = Object.entries(averages)
		.map(([type, data]) => ({ type, avg: data.total / data.count }))
		.sort((a, b) => b.avg - a.avg);

	// Longest and shortest activity type 
	document.getElementById('longestActivityType').innerText = avgData[0]?.type || 'N/A';
	document.getElementById('shortestActivityType').innerText = avgData[avgData.length - 1]?.type || 'N/A';

	const weekend = ['Sat', 'Sun'];
	const distByDay = distData.reduce((acc, d) => {
		const key = weekend.includes(d.day) ? 'weekend' : 'weekday';
		if (!acc[key]) acc[key] = { total: 0, count: 0 };
		acc[key].total += d.distance;
		acc[key].count++;
		return acc;
	}, {});

	const weekdayMean = distByDay.weekday.total / distByDay.weekday.count;
	const weekendMean = distByDay.weekend.total / distByDay.weekend.count;
	document.getElementById('weekdayOrWeekendLonger').innerText =
		weekendMean > weekdayMean ? 'weekends' : 'weekdays';

	renderVis();
}

//Wait for the DOM to load
document.addEventListener('DOMContentLoaded', function (event) {
	loadSavedRunkeeperTweets().then(parseTweets);
});