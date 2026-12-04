import { Settings } from "lucide-react";
import { Controls } from "./Controls";

export function Timer({ serverDay, serverTime, now, timeZone, changeTimeZone, changeFollowingAmount, amount }) {
  return (
    <div className="row py-4 m-0 d-flex justify-content-center">
      <div className='col-4 col-xxl- col-xl-3 card pb-2 my-shad' style={{ minWidth: "300px", backgroundColor: "#eedbe7" }}>
        <div className="row">
          <div className="col-2 px-0"></div>
          <div className="col-8 px-0 my-2">
            <div className="flex-column justify-content-center align-items-center">

              <h1 className='text-center text-nowrap my-font'>{serverDay.format(now)}:</h1>
              <h1 className='text-center text-nowrap my-font'>{serverTime.format(now)}</h1>
            </div>
          </div>
          <div className="col-2 px-0 d-flex align-items-end justify-content-center">
            <button className="mb-4 p-1 btn my-btn"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#controls"
              aria-expanded="false"
              aria-controls="controls">
              <Settings size={25} />
            </button>
          </div>
          <div className="card-footer text-body-secondary d-flex justify-content-center">
            <span className="text-center my-font-secondary"> {`Server Timezone: ${timeZone}`} </span>
          </div>
          
          <div className="pt-4 mt-1 card-footer collapse" id="controls">
            <Controls timeZone={timeZone} changeTimeZone={changeTimeZone} changeFollowingAmount={changeFollowingAmount} amount={amount}/>
          </div>
        </div>
      </div>
    </div>
  )
}