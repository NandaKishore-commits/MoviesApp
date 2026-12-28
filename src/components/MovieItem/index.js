import {Link} from 'react-router-dom'

import './index.css'

const MovieItem = props => {
  const {movieDetails} = props
  const {id, title, posterPath} = movieDetails

  return (
    <div className="movie-item">
      <Link to={`/movies/${id}`}>
        <img className="movie-item-image" src={posterPath} alt={title} />
      </Link>
    </div>
  )
}

export default MovieItem
