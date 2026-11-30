import { Router } from 'express';
import authRoutes from './auth.routes.js';
import bookingRoutes from './booking.routes.js';
import genreRoutes from './genre.routes.js';
import hallRoutes from './hall.routes.js';
import logRoutes from './log.routes.js';
import movieRoutes from './movie.routes.js';
import reviewRoutes from './review.routes.js';
import sessionRoutes from './session.routes.js';
import tmdbRoutes from './tmdb.routes.js';

const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/movies', movieRoutes);
v1Router.use('/genres', genreRoutes);
v1Router.use('/halls', hallRoutes);
v1Router.use('/sessions', sessionRoutes);
v1Router.use('/bookings', bookingRoutes);
v1Router.use('/reviews', reviewRoutes);
v1Router.use('/tmdb', tmdbRoutes);
v1Router.use('/logs', logRoutes);

export default v1Router;
