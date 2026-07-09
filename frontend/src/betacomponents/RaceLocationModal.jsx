import { useEffect } from "react";
import placeholder from "../assets/placeholder.png";

export function RaceLocationModal({ race, onClose }) {
    return (
        <div className="my-modal-backdrop">
            <div className="my-modal" style={{ minWidth: "340px", backgroundColor: "#eedbe7"}}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header text-center">
                            <h1 className="modal-title fs-4 my-font">Race Location:</h1>
                            <button type="button" className="btn-close" onClick={onClose}></button>
                        </div>
                        <div className="rounded mt-2 p-2 my-shad" style={{ borderColor: "#c2c2c2", borderStyle: "solid", borderWidth: "1px" }}>
                            <h4 className="text-center my-font">{race ? `${race.raceName}:` : ""}</h4>
                            <a
                                href={placeholder}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="location-image-link"
                            >
                                <img src={placeholder} className="img-fluid rounded" alt="..."></img>
                            </a>
                            <small className="d-block text-center mt-2 my-font-secondary">
                                Click image to open image in a new tab
                            </small>
                        </div>
                        <div className="modal-footer mt-3 d-flex justify-content-center">
                            <div className="">
                                <span className="mx-1 my-font-secondary" style={{ fontWeight: "bold" }}>Closest Fast Travel:</span> <span className="my-font" style={{ textDecoration: "underline" }}>{race ? race.fastTravel : ""}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}