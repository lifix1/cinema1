import { Router } from 'express';
import authRoutes from './auth.routes.ts';
import bookingRoutes from './booking.routes.ts';
import genreRoutes from './genre.routes.ts';
import hallRoutes from './hall.routes.ts';
import movieRoutes from './movie.routes.ts';
import reviewRoutes from './review.routes.ts';
import sessionRoutes from './session.routes.ts';

const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/movies', movieRoutes);
v1Router.use('/genres', genreRoutes);
v1Router.use('/halls', hallRoutes);
v1Router.use('/sessions', sessionRoutes);
v1Router.use('/bookings', bookingRoutes);
v1Router.use('/reviews', reviewRoutes);

export default v1Router;
