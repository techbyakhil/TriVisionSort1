require('dotenv').config();
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"));

// Models
const User = require('./models/User');
let genresCache = [];

async function loadGenres() {
  const response = await axios.get(`https://api.themoviedb.org/3/genre/movie/list?api_key=${process.env.TMDB_API_KEY}`);
  genresCache = response.data.genres;
}
loadGenres();
app.get('/', async (req, res) => {
  const response = await axios.get(`https://api.themoviedb.org/3/trending/movie/week?api_key=${process.env.TMDB_API_KEY}`);
  res.render('index', { movies: response.data.results, genres: genresCache });
});
app.post('/search', async (req, res) => {
  const { query, genre } = req.body;

  try {
    let response = await axios.get(`https://api.themoviedb.org/3/search/movie`, {
      params: {
        api_key: process.env.TMDB_API_KEY,
        query
      }
    });

    let movies = response.data.results;

    // Filter by genre if selected
    if (genre) {
      movies = movies.filter(movie => movie.genre_ids.includes(parseInt(genre)));
    }

    // Save search history if user is logged in
    if (req.session.userId) {
      await User.findByIdAndUpdate(req.session.userId, {
        $push: { searchHistory: query }
      });
    }

    res.render('search', { movies, query });
  } catch (error) {
    console.error(error);
    res.render('search', { movies: [], query });
  }
});


// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'movieRecSecret',
  resave: false,
  saveUninitialized: false
}));
app.set('view engine', 'ejs');
//watchlist
app.get('/watchlist', async (req, res) => {
  if (!req.session.userId) return res.redirect('/login');

  try {
    const user = await User.findById(req.session.userId);
    const movieDetails = [];

    for (let id of user.watchlist) {
      const result = await axios.get(`https://api.themoviedb.org/3/movie/${id}?api_key=${process.env.TMDB_API_KEY}`);
      movieDetails.push(result.data);
    }

    res.render('watchlist.ejs', { movies: movieDetails });
  } catch (err) {
    console.error(err);
    res.send("Failed to load watchlist");
  }
});
app.post('/watchlist/remove', async (req, res) => {
  const movieId = parseInt(req.body.movieId);
  if (!req.session.userId) return res.redirect('/login');

  try {
    await User.findByIdAndUpdate(req.session.userId, {
      $pull: { watchlist: movieId }
    });
    res.redirect('/watchlist');
  } catch (err) {
    console.error(err);
    res.send("Failed to remove from watchlist");
  }
});

// Auth Middleware
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) return next();
  res.redirect('/login');
};

// Routes
app.get('/', async (req, res) => {
  const response = await axios.get(`https://api.themoviedb.org/3/trending/movie/week?api_key=${process.env.TMDB_KEY}`);
  res.render('index', { movies: response.data.results });
});

app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await User.create({ username, password: hash });
  res.redirect('/login');
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (user && await bcrypt.compare(password, user.password)) {
    req.session.userId = user._id;
    res.redirect('/dashboard');
  } else {
    res.send('Login failed');
  }
});

app.get('/dashboard', isAuthenticated, async (req, res) => {
  const genres = await axios.get(`https://api.themoviedb.org/3/genre/movie/list?api_key=${process.env.TMDB_KEY}`);
  res.render('dashboard', { genres: genres.data.genres });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
