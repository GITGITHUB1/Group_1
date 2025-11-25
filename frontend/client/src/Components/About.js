import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BACKEND_URL = "http://127.0.0.1:5000";

const About = () => {

    const navigate = useNavigate();
    const [userData, setUserData] = useState({});
    const [message, setMessage] = useState('');
    const num = useRef();
    num.current = 1;

    //A state variable to display all the posts
    const [theme, setTheme] = useState([]);
    //A state variable to check to display posts or not
    const [check, setCheck] = useState(true);

    //useEffect HOOk to run only for once so that it can check that the user is already logged in or not.
    const hitBackendAbout = async () => {
        try {
            const response = await fetch(`${BACKEND_URL}/about`, {
                method: 'GET',
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                credentials: "include"
                //The above statement is required as here we are sending cookies HERE
            });
            //Here let's compare it with the Promises ,
            //val11=response,val2=response.json(); and val1 is the first promise hit data received
            const data = await response.json();
            console.log(data);
            setUserData(data);
            if (response.status === 200) {
                console.log("Perfectly executed");
                setCheck(true);
            }
            else if (!response.status === 200) {
                setCheck(false);
                console.log("Error occurred");
                navigate('/login');
            }
        } catch (e) {
            console.log("Error in about: ", e);
            setCheck(false);
            navigate('/login');
        }
    }

    //Function which is triggered on submitting the messageBox 
    const submitPost = async (e) => {
        e.preventDefault();
        const response = await fetch(`${BACKEND_URL}/quote`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                name: userData.name,
                message: message
            })
        })

        const data = await response.json();
        if (!data || response.status !== 201) {
            const alertBox = document.getElementById('alertBox');
            alertBox.innerHTML = `<div class="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>OOP's! </strong>Your post has not been added.
            <button type="button" class="close" data-dismiss="alert" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>`;

            setTimeout(() => {
                alertBox.innerHTML = '';
            }, 3000)
        }
        else {
            const alertBox = document.getElementById('alertBox');
            alertBox.innerHTML = `<div class="alert alert-success alert-dismissible fade show" role="alert">
            <strong>Hurrah! </strong>Your post has been added successfully.
            <button type="button" class="close" data-dismiss="alert" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>`;

            setTimeout(() => {
                alertBox.innerHTML = '';
            }, 3000)
            setMessage('');
        }
    }

    useEffect(() => {
        hitBackendAbout();
    }, [])

    return (
        <>
            <div id="alertBox"></div>
            {
                !check ?
                    <>
                        <div className="container mt-5">
                            <div className="row">
                                <div className="col-md-12 text-center">
                                    <h1>You are not logged in</h1>
                                </div>
                            </div>
                        </div>
                    </>
                    :
                    <div className="container emp-profile my-5">
                        <form method="">
                            <div className="row">
                                <div className="col-md-4">
                                    <div className="profile-img">
                                        <img src="https://source.unsplash.com/random/400x400?face" alt="user" />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="profile-head">
                                        <h5>{userData.name}</h5>
                                        <h6>{userData.email}</h6>
                                        <p className="profile-rating mt-3 mb-5">Country : <span>{userData.country}</span></p>

                                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                                            <li className="nav-item">
                                                <a className="nav-link active" id="home-tab" data-toggle="tab" href="#home"
                                                    role="tab" aria-controls="home" aria-selected="true">About</a>
                                            </li>
                                            <li className="nav-item">
                                                <a className="nav-link" id="profile-tab" data-toggle="tab" href="#profile"
                                                    role="tab" aria-controls="profile" aria-selected="false">Messages</a>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="row mt-3">
                                <div className="col-md-4">
                                    <div className="profile-work">
                                        <p>ADDRESS</p>
                                        <p>{userData.address}</p>
                                        <p>CITY</p>
                                        <p>{userData.city}</p>
                                    </div>
                                </div>

                                <div className="col-md-8">
                                    <div className="tab-content profile-tab" id="myTabContent">
                                        <div className="tab-pane fade show active" id="home" role="tabpanel" aria-labelledby="home-tab">
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <label>Name</label>
                                                </div>
                                                <div className="col-md-6">
                                                    <p>{userData.name}</p>
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <label>Email</label>
                                                </div>
                                                <div className="col-md-6">
                                                    <p>{userData.email}</p>
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <label>Country</label>
                                                </div>
                                                <div className="col-md-6">
                                                    <p>{userData.country}</p>
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <label>City</label>
                                                </div>
                                                <div className="col-md-6">
                                                    <p>{userData.city}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="tab-pane fade" id="profile" role="tabpanel" aria-labelledby="profile-tab">
                                            <form method="POST" onSubmit={submitPost}>
                                                <div className="form-group">
                                                    <label htmlFor="exampleFormControlTextarea1">Write your message here</label>
                                                    <textarea
                                                        className="form-control"
                                                        id="exampleFormControlTextarea1"
                                                        rows="3"
                                                        value={message}
                                                        onChange={(e) => setMessage(e.target.value)}
                                                    ></textarea>
                                                </div>
                                                <button type="submit" className="btn btn-primary">Post</button>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Optionally you can render 'theme' posts here if you want */}
                        </form>
                    </div>
            }
        </>
    )
}

export default About