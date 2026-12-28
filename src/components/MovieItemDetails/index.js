/* eslint-disable react/no-unknown-property */
import {Component} from 'react'
import Cookies from 'js-cookie'
import {format} from 'date-fns'
import Loader from 'react-loader-spinner'
import Header from '../Header'
import Footer from '../Footer'
import SimilarMovieItem from '../SimilarMovieItem'

import './index.css'

const apiConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class MovieItemDetails extends Component {
  state = {movieDetails: {}, apiStatus: apiConstants.initial}

  componentDidMount() {
    this.getMovieDetails()
  }

  // Refetch when a "More like this" movie changes the URL
  componentDidUpdate(prevProps) {
    const {match} = this.props
    if (prevProps.match.params.id !== match.params.id) {
      this.getMovieDetails()
    }
  }

  getFormattedMovie = movie => ({
    adult: movie.adult,
    backdropPath: movie.backdrop_path,
    budget: movie.budget,
    id: movie.id,
    overview: movie.overview,
    posterPath: movie.poster_path,
    releaseDate: movie.release_date,
    runtime: movie.runtime,
    title: movie.title,
    voteAverage: movie.vote_average,
    voteCount: movie.vote_count,
    genres: movie.genres,
    spokenLanguages: movie.spoken_languages.map(each => ({
      id: each.id,
      englishName: each.english_name,
    })),
    similarMovies: movie.similar_movies.map(each => ({
      id: each.id,
      title: each.title,
      backdropPath: each.backdrop_path,
      posterPath: each.poster_path,
    })),
  })

  // Keeps the three latest movies, newest first, without duplicates
  saveRecentMovie = movie => {
    const stored = JSON.parse(localStorage.getItem('recentMovies')) || []
    const updated = [
      {id: movie.id, moviePoster: movie.backdropPath},
      ...stored.filter(each => each.id !== movie.id),
    ].slice(0, 3)
    localStorage.setItem('recentMovies', JSON.stringify(updated))
  }

  getMovieDetails = async () => {
    this.setState({apiStatus: apiConstants.inProgress})
    const {match} = this.props
    const {id} = match.params
    const options = {
      headers: {Authorization: `Bearer ${Cookies.get('jwt_token')}`},
    }
    const response = await fetch(
      `https://apis.ccbp.in/movies-app/movies/${id}`,
      options,
    )
    if (response.ok) {
      const data = await response.json()
      const movieDetails = this.getFormattedMovie(data.movie_details)
      this.saveRecentMovie(movieDetails)
      this.setState({movieDetails, apiStatus: apiConstants.success})
    } else {
      this.setState({apiStatus: apiConstants.failure})
    }
  }

  getDuration = runtime => {
    const hours = Math.trunc(runtime / 60)
    const minutes = runtime % 60
    if (hours === 0) return `${minutes}m`
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  }

  renderSuccessView = () => {
    const {movieDetails} = this.state
    const {
      adult,
      backdropPath,
      budget,
      genres,
      overview,
      releaseDate,
      runtime,
      similarMovies,
      spokenLanguages,
      title,
      voteAverage,
      voteCount,
    } = movieDetails

    return (
      <>
        <div
          className="movie-item-poster-container"
          style={{
            backgroundImage: `linear-gradient(90.33deg, #181818 -6.5%, rgba(24, 24, 24, 0.6) 57.15%, rgba(24, 24, 24, 0) 99.77%), url(${backdropPath})`,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <Header />
          <div className="movie-details-top-poster-text-container">
            <h1 className="movie-details-page-title">{title}</h1>
            <div className="movie-duration-certification-release-year-container">
              <p className="movie-duration">{this.getDuration(runtime)}</p>
              <p className="movie-certificate">{adult ? 'A' : 'U/A'}</p>
              <p className="release-year">
                {new Date(releaseDate).getFullYear()}
              </p>
            </div>
            <p className="movie-overview">{overview}</p>
            <button className="play-button-in-movie-details" type="button">
              Play
            </button>
          </div>
        </div>
        <div className="movie-item-details-bottom-container">
          <div className="all-labels-and-info-container">
            <div className="one-content-label-and-info-container">
              <h3 className="content-label-text">Genres</h3>
              <ul className="genres-list-container">
                {genres.map(each => (
                  <li key={each.id}>
                    <p className="info-text">{each.name}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="one-content-label-and-info-container">
              <h3 className="content-label-text">Audio Available</h3>
              <ul className="genres-list-container">
                {spokenLanguages.map(each => (
                  <li key={each.id}>
                    <p className="info-text">{each.englishName}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="two-content-label-and-info-container">
              <h3 className="content-label-text">Rating Count</h3>
              <p className="info-text">{voteCount}</p>
              <h3 className="content-label-text">Rating Average</h3>
              <p className="info-text">{voteAverage}</p>
            </div>
            <div className="two-content-label-and-info-container">
              <h3 className="content-label-text">Budget</h3>
              <p className="info-text">{budget}</p>
              <h3 className="content-label-text">Release Date</h3>
              <p className="info-text">
                {releaseDate && format(new Date(releaseDate), 'do MMMM yyyy')}
              </p>
            </div>
          </div>
          <h3 className="similar-movies-heading">More like this</h3>
          <ul className="similar-movies-list-container">
            {similarMovies.map(each => (
              <SimilarMovieItem similarMovieDetails={each} key={each.id} />
            ))}
          </ul>
          <Footer />
        </div>
      </>
    )
  }

  renderLoadingView = () => (
    <>
      <Header />
      <div
        testid="loader"
        className="movie-details-page-loader-failure-container"
      >
        <Loader type="TailSpin" color="#D81F26" height={50} width={50} />
      </div>
    </>
  )

  renderFailureView = () => (
    <>
      <Header />
      <div className="movie-details-page-loader-failure-container">
        <img
          alt="failure view"
          src="https://res.cloudinary.com/dlygjzdo7/image/upload/v1673638803/Netflix%20Clone%20App/Failure%20Views/something-went-wrong-image_xs8afo.png"
          className="movie-details-page-failure-image"
        />
        <p className="movie-details-page-failure-description">
          Something went wrong. Please try again
        </p>
        <button
          onClick={this.getMovieDetails}
          type="button"
          className="movie-details-page-try-again-button"
        >
          Try Again
        </button>
      </div>
    </>
  )

  renderView = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiConstants.success:
        return this.renderSuccessView()
      case apiConstants.inProgress:
        return this.renderLoadingView()
      case apiConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="movie-item-details-main-container">
        {this.renderView()}
      </div>
    )
  }
}

export default MovieItemDetails
