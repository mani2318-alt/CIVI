import React from "react";
import { useNavigate } from "react-router-dom";
import "./Launch.css";

// images
import i1 from "../assets/i1.jpg";
import i2 from "../assets/i2.jpg";
import i3 from "../assets/i3.jpg";
import i4 from "../assets/i4.jpg";
import i5 from "../assets/i5.jpg";
import i8 from "../assets/i8.jpg";
import i9 from "../assets/i9.jpg";
import i12 from "../assets/i12.jpg";
import i13 from "../assets/i13.jpg";
import i14 from "../assets/i14.jpg";
import i17 from "../assets/i17.jpg";
import i18 from "../assets/i18.jpg";
import i19 from "../assets/i19.jpg";
import i21 from "../assets/i21.jpg";
import i22 from "../assets/i22.jpg";
import i23 from "../assets/i23.jpg";
import i24 from "../assets/i24.jpg";

const topImages = [i1, i2, i3, i4, i5, i8, i9, i12];
const bottomImages = [i13, i17, i18, i19, i21, i22, i23, i24];

export default function Launch() {

    const navigate = useNavigate();

    return (

        <div className="launch-container">

            <div className="collage-grid">

                {topImages.map((img, index) => (
                    <div
                        key={index}
                        className="collage-item"
                        style={{ backgroundImage: `url(${img})` }}
                    />
                ))}

                <div
                    className="collage-item collage-center"
                    style={{ backgroundImage: `url(${i14})` }}
                />

                {bottomImages.map((img, index) => (
                    <div
                        key={index + 20}
                        className="collage-item"
                        style={{ backgroundImage: `url(${img})` }}
                    />
                ))}

            </div>


            <div className="launch-overlay">

                <div className="launch-content-box">

                    <h1 className="launch-title">CIVI</h1>

                    <p className="launch-subtitle">
                        Digital Democracy — Participate in shaping your nation
                    </p>

                    <div className="launch-buttons">

                        <button
                            className="login-btn"
                            onClick={() => navigate("/login")}
                        >
                            Login
                        </button>

                        <button
                            className="signup-btn"
                            onClick={() => navigate("/signup")}
                        >
                            Sign Up
                        </button>

                    </div>

                </div>

            </div>

        </div>

    )

}