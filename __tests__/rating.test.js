const request = require('supertest');

const mockPrisma = {
    movie: {
        findFirst: jest.fn(),
        update: jest.fn(),
    },
};

jest.mock('../lib/prisma', () => mockPrisma);

jest.mock('../middleware/authMiddleware', () => {
    return (req, res, next) => {
        req.user = { userId: 'user-123' };
        next();
    };
});

const app = require('../server');

describe('PATCH /api/movies/:id/rating', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza el rating correctamente (200)', async() => {
        const movie = {
            id: 'movie-1',
            rating: 0,
            ownerId: 'user-123',
        };

        mockPrisma.movie.findFirst.mockResolvedValue(movie);
        mockPrisma.movie.update.mockResolvedValue({...movie, rating: 4 });

        const res = await request(app)
            .patch('/api/movies/movie-1/rating')
            .set('Authorization', 'Bearer fake-token')
            .send({ rating: 4 });

        expect(res.status).toBe(200);
        expect(res.body.rating).toBe(4);
    });

    it('devuelve 400 si rating es inválido', async() => {
        const res = await request(app)
            .patch('/api/movies/movie-1/rating')
            .set('Authorization', 'Bearer fake-token')
            .send({ rating: 6 });

        expect(res.status).toBe(400);
    });

    it('devuelve 404 si no existe', async() => {
        mockPrisma.movie.findFirst.mockResolvedValue(null);

        const res = await request(app)
            .patch('/api/movies/movie-1/rating')
            .set('Authorization', 'Bearer fake-token')
            .send({ rating: 3 });

        expect(res.status).toBe(404);
    });
});