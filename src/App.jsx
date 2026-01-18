import React, {useEffect, useState} from 'react'
import Search from "./components/Search.jsx";
import Loading from "./components/Loading.jsx";
import MovieCard from "./components/MovieCard.jsx";
import {useDebounce} from "react-use";
import {getTrendingMovies, updateSearchCount} from "./appwrite.js";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_GET_OPTION = {
	method: "GET",
	headers: {
		accept: "application/json",
		Authorization: 'Bearer ' + API_KEY,
	}
}
export const App = () => {
	const [searchTerm, setSearchTerm] = useState('');
	const [errorMessage, setErrorMessage] = useState(null);
	const [movieList, setMovieList] = useState([]);
	const [trendingMovies, setTrendingMovies] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [debounceSearchTerm, setDebounceSearchTerm] = useState("");

	useDebounce(() => setDebounceSearchTerm(searchTerm), 500, [searchTerm]);

	const fetchMovies = async (query = '') => {
		setIsLoading(true);
		setErrorMessage('');

		try {
			const endpoint = query
				? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
				: `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
			const response = await fetch(endpoint, API_GET_OPTION);

			if (!response.ok) {
				throw new Error('Error fetching movies');
			}
			const data = await response.json();
			if (data.Response === 'False') {
				setErrorMessage(data.Error || 'Failed to fetch movies');
				setMovieList([]);
				return;
			}
			setMovieList(data.results || []);
			if (query && data.results.length > 0) {
				await updateSearchCount(query, data.results[0]);
			}

		} catch (e) {
			console.error("error fetching movies: " + e);
			setErrorMessage('Error fetching movies, try again later.');
		} finally {
			setIsLoading(false);
		}
	}
	const fetchTrendingMovies = async () => {
		try {
			const movies = await getTrendingMovies()
			setTrendingMovies(movies);

		} catch (e) {
			console.error('error fetching trending movies');
		}
	}

	useEffect(() => {
		fetchMovies(debounceSearchTerm);
	}, [debounceSearchTerm]);

	useEffect(() => {
		fetchTrendingMovies()
	}, []);

	return (
		<main>
			<div className="pattern"/>

			<div className="wrapper">
				<header>
					<img src="/hero-img.png" alt="hero image"/>
					<h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without The Hassle</h1>
					<Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
				</header>

				{trendingMovies.length > 0 && (
					<section className="trending">
						<h2>Trending Movies</h2>

						<ul>
							{trendingMovies.map((movie, index) => (
								<li key={movie.$id}>
									<p>{index + 1}</p>
									<img src={movie.poster_url} alt={movie.title}/>
								</li>
							))}
						</ul>
					</section>
				)}

				<section className='all-movies'>
					<h2 className="">All Movies</h2>
					{isLoading ?
						(<Loading/>)
						: errorMessage ? (<p className='text-red-500'>{errorMessage}</p>)
							: (<ul>
								{movieList.map((movie) => (
									<MovieCard key={movie.id} movie={movie}/>
								))}
							</ul>)}
				</section>
			</div>
		</main>
	)
}

export default App;