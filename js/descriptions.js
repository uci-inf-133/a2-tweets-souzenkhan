function parseTweets(runkeeper_tweets) {
	//Do not proceed if no tweets loaded
	if(runkeeper_tweets === undefined) {
		window.alert('No tweets returned');
		return;
	}

	//TODO: Filter to just the written tweets
	tweet_array = runkeeper_tweets.map(function (tweet) {
		return new Tweet(tweet.text, tweet.created_at);
	});

	//Filter to written tweets 
	writtenTweets = tweet_array.filter(t => t.written);
	document.getElementById('searchCount').innerText = writtenTweets.length;
}

function addEventHandlerForSearch() {
	//TODO: Search the written tweets as text is entered into the search box, and add them to the table
	const input = document.getElementById('textFilter');
	const table = document.getElementById('tweetTable');
	const count = document.getElementById('searchCount');
	const searchText = document.getElementById('searchText');
	input.addEventListener('input', () => {
		const query = input.value.trim().toLowerCase();
		table.innerHTML = '';

		if (query === '') {
			count.innerText = '0';
			searchText.innerText = '';
			return;
		}

		const results = writtenTweets.filter(t => t.text.toLowerCase().includes(query));
		count.innerText = results.length;
		searchText.innerText = query;

		results.forEach((t, i) => {
			const tr = document.createElement('tr');
			tr.innerHTML = t.getHTMLTableRow(i + 1);
			table.appendChild(tr);
		});
	});
}

//Wait for the DOM to load
document.addEventListener('DOMContentLoaded', function (event) {
	addEventHandlerForSearch();
	loadSavedRunkeeperTweets().then(parseTweets);
});