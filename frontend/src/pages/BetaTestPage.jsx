import { use, useContext, useEffect, useMemo, useState } from "react";
import { AudioContext } from "../hooks/AudioContext";
import { Title } from "../betacomponents/Title"
import { Timer } from "../betacomponents/Timer";
import { Upcomming } from "../betacomponents/Upcomming";
import { Controls } from "../betacomponents/Controls";
import placeholder from "../assets/placeholder.png";
import { RaceLocationModal } from "../betacomponents/RaceLocationModal";
import { findNextRaces } from "../lib/schedule";
import { RACEDATA } from "../data/races";

export function BetaTestPage() {
  const TIMEZONE_STORAGE_KEY = "ssoPonyChamps.timezone";

  const [now, setNow] = useState(new Date());
  const [amount, setAmount] = useState(18);
  const [timezone, setTimezone] = useState(() => {
    const storedTimezone = localStorage.getItem(TIMEZONE_STORAGE_KEY);

    if (storedTimezone) {
      return storedTimezone;
    }

    const defaultTimezone = "Europe/Copenhagen"
    localStorage.setItem(TIMEZONE_STORAGE_KEY, defaultTimezone);

    return defaultTimezone;
  });
  const [notified, setNotified] = useState(false);
  const { raceStartAudioRef, signUpAudioRef } = useContext(AudioContext);
  const [nextRaces, setNextRaces] = useState([])

  const nextRace = nextRaces[0];
  const followingRaces = nextRaces.slice(1);

  const [selectedRace, setSelectedRace] = useState();
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const API_URL = import.meta.env.VITE_API_BASE_URL

  let serverDay = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "long"
  });
  const serverTime = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  }, [timezone]);

  const signupStatus = calcSignups();

  async function fetchRacesInDB() {
    const params = new URLSearchParams({
      amount: amount,
      timezone: timezone
    })
    let response = await fetch(`${API_URL}/api/races/next?${params}`);
    const nextRacesData = await response.json();
    if (response.ok) {
      setNextRaces(nextRacesData["nextRaces"])
    }

  }

  function fetchRaces() {
    const nextRacesData = findNextRaces(new Date(), 18, RACEDATA, serverDay);
    setNextRaces(nextRacesData)

  }

  function changeTimeZone(selectedTimeZone) {
    setTimezone(selectedTimeZone)
    localStorage.setItem(TIMEZONE_STORAGE_KEY, selectedTimeZone);
  }

  function onNavClick(race) {
    setSelectedRace(race);
    setLocationModalOpen(true);
  }

  function calcSignups() {
    let t = getServerMinSec(now, serverTime);
    const minute = t.minute;
    const second = t.second;
    let nextTime =
      minute < 25 ? 25 :
        minute < 30 ? 30 :
          minute < 55 ? 55 :
            60;
    const secondsLeft = (nextTime - minute) * 60 - second;
    let format = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
    let label = nextTime === 25 || nextTime === 55 ? `Signup opens in:` : `Signup closes in:`;
    return {
      mode: nextTime === 25 || nextTime === 55 ? "opens" : "closes",
      format,
      label,
      secondsLeft
    };
  }

  function getServerMinSec(nowTime, serverTimeZone) {
    const parts = serverTimeZone.formatToParts(nowTime);
    const minute = Number(parts.find((part) => part.type === "minute").value);
    const second = Number(parts.find((part) => part.type === "second").value);
    return { minute, second }
  }

  useEffect(() => {
    let timer;
    function tick() {
      let n = new Date()
      setNow(n);

      let t = getServerMinSec(n, serverTime);
      //Alarm logic
      let minutes = t.minute;
      if (minutes == 0 || minutes == 30) { //race is happening now!
        setNotified((oldValue) => {
          let value = true;
          if (!oldValue) {
            raceStartAudioRef.current.play();
            fetchRaces()
          }
          return value
        })
      } else if (minutes == 55 || minutes == 25) { //sign ups are happening now!
        setNotified((oldValue) => {
          let value = true;
          if (!oldValue) {
            signUpAudioRef.current.play();
            fetchRaces()
          }
          return value
        });
      }
      else {
        setNotified(false);
      }
      //Alarm logic ends


      const delay = 1000 - (Date.now() % 1000);
      timer = setTimeout(tick, delay);
    }
    tick();
    return () => clearTimeout(timer)
  }, [serverTime])

  useEffect(() => {
    fetchRaces()
  }, [timezone, amount])

  return (<>
    <div className="home__bg">
      <Title />
    </div>
    <div className="container-fluid">
      <div className='row'>
        <div className='col px-0'>
          <Timer serverDay={serverDay} serverTime={serverTime} timeZone={timezone} now={now} changeTimeZone={changeTimeZone} changeFollowingAmount={setAmount} amount={amount} />
        </div>
      </div>
      <div className='row'>
        <div className="col px-0"></div>
        <div className="col-11 px-0">
          <div className="row d-flex justify-content-center">
            <div className='col-8 col-lg col-xl-5 col-xxl-4 px-0 px-lg-3 my-sm-card'>
              {nextRace && <Upcomming output="nextFirst" onNav={onNavClick} raceList={[nextRace]} signupStatus={signupStatus} />}
              {/* <Controls /> */}
            </div>
            <div className='col-8 col-lg col-xl-5 col-xxl-4 px-0 px-lg-3 my-sm-card'>
              <Upcomming output="nextRaces" onNav={onNavClick} raceList={followingRaces} />
            </div>
          </div>
        </div>
        <div className="col px-0"></div>
      </div>

      {locationModalOpen && (<RaceLocationModal race={selectedRace} onClose={() => setLocationModalOpen(false)} />)}
    </div>
  </>)
}