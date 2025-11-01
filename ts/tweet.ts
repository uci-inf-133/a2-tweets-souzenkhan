class Tweet {
	private text:string;
	time:Date;

	constructor(tweet_text:string, tweet_time:string) {
        this.text = tweet_text;
		this.time = new Date(tweet_time);//, "ddd MMM D HH:mm:ss Z YYYY"
	}

	//returns either 'live_event', 'achievement', 'completed_event', or 'miscellaneous'
    get source():string {
        //Identify whether the source is a live event, an achievement, a completed event, or miscellaneous.
        const t = this.text.toLowerCase();

        if (t.includes('watch my') || t.includes('live') || t.includes('#rklive')) {
            return 'live_event';
        }
        if (t.includes('achieved') || t.includes('goal') || t.includes('personal record')) {
            return 'achievement';
        }
        if (t.startsWith('just completed') || t.startsWith('just posted')) {
            return 'completed_event';
        }
        return 'miscellaneous';
    }

    //returns a boolean, whether the text includes any content written by the person tweeting.
    get written():boolean {
        //Identify whether the tweet is written
        return this.writtenText.trim().length>0;
    }

    get writtenText():string {
        //Removing hashtags and URLs
        let s = this.text.replace(/https?:\/\/\S+/gi, '').trim(); 
        s = s.replace(/#\S+/g, '').trim(); 
        s = s.replace(/with @runkeeper\.? ?check it out!?\.?/gi, '').trim();

        //Isolating after the dash
        const dashIdx = s.indexOf(' - ');
        if (dashIdx !== -1) {
            const after = s.slice(dashIdx + 3).trim();
            if (after.length > 0) return after;
        }

        //Removing the intro text
        s = s.replace(/^just (completed|posted) (a|an) [^\n-]*/i, '').trim();

        const lowered = s.toLowerCase();
        if (
            lowered === '' ||
            lowered.includes('check it out') ||
            lowered.includes('with @runkeeper')
        ) {
        return '';
        }

        return s;
    }

    get activityType():string {
        if (this.source != 'completed_event') {
            return "unknown";
        }
        //Parse the activity type from the text of the tweet
        const t = this.text.toLowerCase();
        const map: { [k: string]: RegExp } = {
        run: /\brun\b/,
        walk: /\bwalk\b/,
        bike: /\b(bike|cycling)\b/,
        swim: /\bswim\b/,
        elliptical: /\belliptical\b/,
        spinning: /\bspinning\b/,
        hike: /\bhike\b/,
        yoga: /\byoga\b/,
        circuit: /\bcircuit\b/,
        freestyle: /\bfreestyle\b/,
        };

        for (const type in map) {
            if (map[type].test(t)) return type;
        }
        return 'other';
    }

    get distance():number {
        if(this.source != 'completed_event') {
            return 0;
        }
        //Parse the distance from the text of the tweet
        const match = this.text.match(/([\d]+(?:\.[\d]+)?)\s*(km|mi)\b/i);
        if (!match) return 0;

        const num = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        if (isNaN(num)) return 0;

        return unit === 'km' ? num / 1.609 : num; // converting km to mi
    }

    getHTMLTableRow(rowNumber:number):string {
        //Return a table row which summarizes the tweet with a clickable link to the RunKeeper activity
        const urlMatch = this.text.match(/https?:\/\/\S+/);
        const link = urlMatch
        ? `<a href="${urlMatch[0]}" target="_blank">${urlMatch[0]}</a>`
        : '';

        return `
        <tr>
            <td>${rowNumber}</td>
            <td>${this.activityType}</td>
            <td>${this.escapeHTML(this.text).replace(
            /https?:\/\/\S+/,
            link
            )}</td>
        </tr>`;
    }

      private escapeHTML(s: string): string {
        return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }
}

//Making the tweet accessible
(window as any).Tweet = Tweet;


