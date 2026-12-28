/* eslint-disable react/no-unknown-property */
import './index.css'

const SimilarMovieItem = props => {
  const {similarMovieDetails} = props
  const {posterPath, title} = similarMovieDetails
  return (
    <img
      testid="movieItem"
      alt={title}
      className="similar-movie-image"
      src={posterPath}
    />
  )
}

export default SimilarMovieItem
