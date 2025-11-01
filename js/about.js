function parseTweets(runkeeper_tweets) {
	//Do not proceed if no tweets loaded
	if(runkeeper_tweets === undefined) {
		window.alert('No tweets returned');
		return;
	}

	tweet_array = runkeeper_tweets.map(function(tweet) {
		return new Tweet(tweet.text, tweet.created_at);
	});
	
	//This line modifies the DOM, searching for the tag with the numberTweets ID and updating the text.
	//It works correctly, your task is to update the text of the other tags in the HTML file!
	document.getElementById('numberTweets').innerText = tweet_array.length;	
	const sorted = tweet_array.slice().sort((a, b) => a.time - b.time);
	const earliest = sorted[0];
	const latest = sorted[sorted.length - 1];
	document.getElementById('firstDate').innerText = earliest.time.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
	document.getElementById('lastDate').innerText = latest.time.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

	//counting tweets by the source type 

		const categories = ['completed_event', 'live_event', 'achievement', 'miscellaneous'];
	const counts = {};
	categories.forEach(c => counts[c] = 0);
	tweet_array.forEach(t => counts[t.source] = (counts[t.source] || 0) + 1);

	//Helper function setting all the elements of a class
	function setClassText(className, value) {
		const els = document.getElementsByClassName(className);
		for (const el of els) el.innerText = value;
	}

	//setting counts and percentages 
	setClassText('completedEvents', counts['completed_event']);
	setClassText('liveEvents', counts['live_event']);
	setClassText('achievements', counts['achievement']);
	setClassText('miscellaneous', counts['miscellaneous']);

	const total = tweet_array.length;
	setClassText('completedEventsPct', (100 * counts['completed_event'] / total).toFixed(2) + '%');
	setClassText('liveEventsPct', (100 * counts['live_event'] / total).toFixed(2) + '%');
	setClassText('achievementsPct', (100 * counts['achievement'] / total).toFixed(2) + '%');
	setClassText('miscellaneousPct', (100 * counts['miscellaneous'] / total).toFixed(2) + '%');

	//Completed tweets
	const completed = tweet_array.filter(t => t.source === 'completed_event');
	const written = completed.filter(t => t.written);
	setClassText('written', written.length);
	const writtenPct = completed.length > 0 ? (100 * written.length / completed.length).toFixed(2) : '0.00';
	setClassText('writtenPct', writtenPct + '%');
}

//Wait for the DOM to load
document.addEventListener('DOMContentLoaded', function (event) {
	loadSavedRunkeeperTweets().then(parseTweets);
});