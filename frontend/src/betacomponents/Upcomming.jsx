import { useContext, useEffect, useState } from 'react';
import { RaceCard } from '../betacomponents/RaceCard.jsx';


export function Upcomming({ output, onNav, raceList, signupStatus }) {
  return (
      <div className='mb-5' style={{ minWidth: "310px" }}>
        <h1 className='text-center text-light mx-4 my-font'>{(output === "nextFirst") ? "Next Race:" : "Following Races:"}</h1>
        <div className={`card text-center ${output !== "nextFirst" ? "following-races-frame" : ""}`} id="highlightFirst" style={{backgroundColor: "#eedbe7"}} >
          {raceList?.map((race, index) => (
            <RaceCard race={race} onNav={onNav} variant={(output === "nextFirst") ? "nextRace" : "following"} signupStatus={output === "nextFirst" ? signupStatus : null} key={index} />
          ))}
        </div>
      </div>
  );
}
