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
      <main role="main">

        <div className="jumbotron p-3 p-md-5 mt-4 text-white rounded bg-dark">
          <div className="col-md-12 px-0">
            <h1 className="display-4 font-italic">Got something on your mind? </h1>
            <h3><p className="lead my-3">Where ideas connect and conversations come alive. Share your thoughts freely, explore new viewpoints, and build meaningful connections with people who think like you — or challenge you.</p></h3>
            <Link className="nav-NavLink" to="/about"><button type="button" className="btn btn-danger btn-lg"> Start your journey !</button></Link>

          </div>
        </div>
        <hr className="featurette-divider" />
        <div className='text-center my-5'>
          <button type="button" className="btn btn-primary"><h1 className='display-4'>Our Community</h1></button>
        </div>
        <hr className="featurette-divider my-5" />

        {/* Dynamically fetching the posts */}
        {
          post.map((elem, idx) => {
            return <Helper key={idx} elem={elem}></Helper>
          })
        }

        <footer className="container">
          <p className="float-right"><a href="#">Back to top</a></p>
          <p>© 2024 All Rights Reserved by Raghav</p>
        </footer>
      </main>
    </>
  )
}

export default Home;