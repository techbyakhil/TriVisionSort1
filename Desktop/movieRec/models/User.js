const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  watchlist: [Number],          // Movie IDs
  searchHistory: [String]       // Stored searches
});

module.exports = mongoose.model('User', userSchema);
app.post('/watchlist/add', async (req, res) => {
  if (!req.session.userId) return res.redirect('/login');

  const userId = req.session.userId;
  const movieId = parseInt(req.body.movieId);

  try {
    await User.findByIdAndUpdate(userId, {
      $addToSet: { watchlist: movieId } // Avoid duplicates
    });
    res.redirect('back');
  } catch (err) {
    console.error(err);
    res.send("Failed to add to watchlist");
  }
});
