const path = require('path');
const express = require('express');
const methodOverride = require('method-override');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/', taskRoutes);

app.use((req, res) => {
  res.status(404).render('404', { message: 'Page not found.' });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render('404', { message: 'Something went wrong on the server.' });
});

module.exports = app;
