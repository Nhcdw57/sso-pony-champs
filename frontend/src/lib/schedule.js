

// all set to export I think
//================= this depends on: [roundedTime,checkRaceData]
export function findNext(input = new Date(), amount = 4, fNData, sTT, sD) {
    // returns an array of race,time pairs, X being the amount which also defaults to 4
    let time = new Date(input);
    // creates a time/day pairing in the format (example): [%H:%M, "Monday"]
    let conversion = () => [sTT.format(roundedTime(time)), sD.format(roundedTime(time))];
    let nextRaceTimes = [];
    // sets up a list of time/day parings, incrementing by 30 minutes
    for (let i = 0; i < amount; i++) {
        nextRaceTimes.push(conversion());
        time.setMinutes(time.getMinutes() + 30);
    }
    // runs a check on the data to make sure no conflicting data time slot wise is taken in
    let timeTable = checkRaceData(fNData)[1];
    let nextFoundRaces = []
    // goes over each value in the list of time/day pairs
    for (let raceTimeArray of nextRaceTimes) {
        let raceTime = raceTimeArray[0];
        let day = raceTimeArray[1];
        let race = timeTable[raceTime][day];
        nextFoundRaces.push([race.raceName, raceTime]);
    }

    return nextFoundRaces
}

export function findNextRaces(input = new Date(), amount = 4, fNData, serverDay) {
    // intakes a time, amount, race data, and name of the timezone
    // returns a json of the name, the time and fastTravel locations
    let time = new Date(input);
    // creates a time/day pairing in the format (example): [%H:%M, "Monday"]
    const serverTime = new Intl.DateTimeFormat("en-US", {
        timeZone: serverDay.resolvedOptions().timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    let conversion = () => [
        serverTime.format(roundedTime(time)),
        serverDay.format(roundedTime(time))
    ];
    let nextRaceTimes = [];
    for (let i = 0; i < amount; i++) {
        nextRaceTimes.push(conversion());
        time.setMinutes(time.getMinutes() + 30);
    }
    // runs a sanitary check on the data to make sure no bad data is taken in and gest a validated mapping of day/time to race
    let timeTable = checkRaceData(fNData)[1];
    let nextFoundRaces = []
    // goes over each value in the list of time/day pairs
    for (let raceTimeArray of nextRaceTimes) {
        let raceTime = raceTimeArray[0];
        let day = raceTimeArray[1];
        // race here actually gets the full info from racedata
        let race = timeTable[raceTime][day];
        // strips the day/times from the object
        let raceBuffer = {
            "raceName": race["raceName"],
            "raceTime": raceTime,
            "fastTravel": race["fastTravel"]
        };
        nextFoundRaces.push(raceBuffer);
    }

    return nextFoundRaces
}


//all set to export I think
function roundedTime(input = new Date()) { //figures out next race start time

    let time = new Date(input);
    let minutes = time.getMinutes();

    if (minutes < 30) {
        time.setMinutes(30);
    } else if (minutes >= 30) {
        time.setHours(time.getHours() + 1);
        time.setMinutes(0);
    }
    return time
}

//all set to export I think
function checkRaceData(raceList) { 
    // actually, validation-wise, this function only validates the race list for conflicts of time or absence of a race in a time slot
    // the function builds a map of day/time to race while checking and then returns the verified map
    let days = ["Monday", 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    let raceTimeList = [
        '00:00', '00:30',
        '01:00', '01:30',
        '02:00', '02:30',
        '03:00', '03:30',
        '04:00', '04:30',
        '05:00', '05:30',
        '06:00', '06:30',
        '07:00', '07:30',
        '08:00', '08:30',
        '09:00', '09:30',
        '10:00', '10:30',
        '11:00', '11:30',
        '12:00', '12:30',
        '13:00', '13:30',
        '14:00', '14:30',
        '15:00', '15:30',
        '16:00', '16:30',
        '17:00', '17:30',
        '18:00', '18:30',
        '19:00', '19:30',
        '20:00', '20:30',
        '21:00', '21:30',
        '22:00', '22:30',
        '23:00', '23:30'
    ];
    let check = {};
    let problems = [];
    //for every timeslot of a day
    for (let timeSlot of raceTimeList) {
        check[timeSlot] = {};
        // for every day of the week
        for (let day of days) {
            // for every race in the Race data
            for (let race of raceList) {
                // take the whole list of racetimes in race data for that race on that day
                let raceTimes = Array.from(race[day]);
                if (Array.isArray(raceTimes)) {
                    //checks if there's already something else in the timeslot (as recorded by check)
                    if (raceTimes.indexOf(timeSlot) !== -1 && Object.hasOwn(check[timeSlot], day)) {
                        problems.push(`There is a conflict of time on ${day} ${timeSlot} between ${race.raceName} and ${check[timeSlot][day].raceName}`);
                        problems.push({ "day": day, "time": timeSlot, "existingRace": check[timeSlot][day].raceName, "conflictingRace": race.raceName })
                        return [false, problems];
                    } else if (raceTimes.indexOf(timeSlot) !== -1) {
                        // puts the race into the time/day slot
                        check[timeSlot][day] = race;

                    }
                }
            }
        }
        //checks if the timeslot of check has 7 races
        if (Object.keys(check[timeSlot]).length !== 7) {
            problems.push(`${timeSlot} doesn't have 7 days, it has ${Object.keys(check[timeSlot]).length} days and it has the following:`);
            problems.push(check[timeSlot]);
            return [false, problems];
        }
    }
    return [true, check];
}