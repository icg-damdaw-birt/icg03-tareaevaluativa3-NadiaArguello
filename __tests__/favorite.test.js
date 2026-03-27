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

const request = require('supertest');
const app = require('../server');

describe('PATCH /api/movies/:id/favorite', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('debería marcar como favorito', async() => {
        const movie = {
            id: 'movie-1',
            title: 'Inception',
            isFavorite: false,
            ownerId: 'user-123',
        };

        mockPrisma.movie.findFirst.mockResolvedValue(movie);
        mockPrisma.movie.update.mockResolvedValue({...movie, isFavorite: true });

        const res = await request(app)
            .patch('/api/movies/movie-1/favorite')
            .set('Authorization', 'Bearer fake-token');

        expect(res.status).toBe(200);
        expect(res.body.isFavorite).toBe(true);
    });

    it('debería desmarcar como favorito', async() => {
        const movie = {
            id: 'movie-1',
            title: 'Inception',
            isFavorite: true,
            ownerId: 'user-123',
        };

        mockPrisma.movie.findFirst.mockResolvedValue(movie);
        mockPrisma.movie.update.mockResolvedValue({...movie, isFavorite: false });

        const res = await request(app)
            .patch('/api/movies/movie-1/favorite')
            .set('Authorization', 'Bearer fake-token');

        expect(res.status).toBe(200);
        expect(res.body.isFavorite).toBe(false);
    });

    it('debería devolver 404 si la película no existe', async() => {
        mockPrisma.movie.findFirst.mockResolvedValue(null);

        const res = await request(app)
            .patch('/api/movies/movie-wrong/favorite')
            .set('Authorization', 'Bearer fake-token');

        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Película no encontrada');
    });

    it('debería devolver 500 en error del servidor', async() => {
        mockPrisma.movie.findFirst.mockRejectedValue(new Error('DB error'));

        const res = await request(app)
            .patch('/api/movies/movie-1/favorite')
            .set('Authorization', 'Bearer fake-token');

        expect(res.status).toBe(500);
    });
});