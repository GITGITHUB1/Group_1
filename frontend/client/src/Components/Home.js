import React, { useEffect, useState } from 'react'
import LoginModal from './Modal/loginmodal';
import { Link } from 'react-router-dom';
import Helper from './Helper';

const BACKEND_URL = "http://127.0.0.1:5000";

const Home = () => {
  const [post, setPost] = useState([]);
  const url = "https://source.unsplash.com/random/";
  //Hitting Backend to fetch all the posts
  const getPosts = async () => {
    const response = await fetch(`${BACKEND_URL}/getposts`, {
      method: 'GET',
      headers: {
        "Content-Type": "application/json"
      },
    })
    const data = await response.json();
    setPost(data);
    console.log(data);
  }

  useEffect(() => {
    getPosts();
  }, [])
  return (
    <>
      <LoginModal />
      <main role="main">
        <div className="jumbotron">
          <div className="container">
            <h1 className="display-3">Welcome to Wisdom_Rise!</h1>
            <p>Share and explore inspiring quotes.</p>
            <p><Link className="btn btn-primary btn-lg" to="/about" role="button">Go to Profile »</Link></p>
          </div>
        </div>

        <div className="container">
          <div className="row">
            {
              post.map((elem, index) => {
                return (
                  <div className="col-md-4" key={index}>
                    <div className="card mb-4 shadow-sm">
                      <img src={`${url}?sig=${index}`} className="bd-placeholder-img card-img-top" alt="random" />
                      <div className="card-body">
                        <h4 className="card-title">{elem.name}</h4>
                        <p className="card-text">{elem.email}</p>
                        <Helper elem={elem} />
                      </div>
                    </div>
                  </div>
                )
              })
            }
          </div>

          <hr />

          <footer className="container">
            <p className="float-right"><a href="#">Back to top</a></p>
            <p>© 2024 All Rights Reserved by Raghav</p>
          </footer>
        </div>
      </main>
    </>
  )
}

export default Home;