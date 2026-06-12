const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EventHive API',
      version: '1.0.0',
      description: 'API Documentation for the EventHive Backend',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
      {
        url: 'https://your-production-url.com',
        description: 'Production Server',
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    paths: {
      '/api/auth/register': {
        post: {
          summary: 'Register a new user',
          tags: ['Auth'],
          security: [],
          responses: { 201: { description: 'User created' } }
        }
      },
      '/api/auth/login': {
        post: {
          summary: 'Login a user',
          tags: ['Auth'],
          security: [],
          responses: { 200: { description: 'Logged in' } }
        }
      },
      '/api/auth/me': {
        get: {
          summary: 'Get current user profile',
          tags: ['Auth'],
          responses: { 200: { description: 'User data' } }
        }
      },
      '/api/events': {
        get: { summary: 'Get all public events', tags: ['Events'], security: [], responses: { 200: {} } },
        post: { summary: 'Create a new event', tags: ['Events'], responses: { 201: {} } }
      },
      '/api/events/{id}': {
        get: { summary: 'Get single event', tags: ['Events'], security: [], responses: { 200: {} } },
        put: { summary: 'Update event', tags: ['Events'], responses: { 200: {} } },
        delete: { summary: 'Delete event', tags: ['Events'], responses: { 200: {} } }
      },
      '/api/events/{id}/complete': {
        patch: { summary: 'Mark event as completed (Host only)', tags: ['Events'], responses: { 200: {} } }
      },
      '/api/events/{id}/rsvp': {
        post: { summary: 'RSVP to an event', tags: ['RSVP'], responses: { 200: {} } }
      },
      '/api/events/{id}/attendees': {
        get: { summary: 'Get attendees for an event', tags: ['RSVP'], security: [], responses: { 200: {} } }
      },
      '/api/users/me/rsvps': {
        get: { summary: 'Get current user RSVPs', tags: ['RSVP'], responses: { 200: {} } }
      },
      '/api/media/upload': {
        post: { summary: 'Upload event media', tags: ['Media'], responses: { 201: {} } }
      },
      '/api/media/event/{eventId}': {
        get: { summary: 'Get event media', tags: ['Media'], security: [], responses: { 200: {} } }
      },
      '/api/media/{id}': {
        delete: { summary: 'Delete media', tags: ['Media'], responses: { 200: {} } }
      },
      '/api/notifications': {
        get: { summary: 'Get user notifications', tags: ['Notifications'], responses: { 200: {} } }
      },
      '/api/notifications/{id}/read': {
        patch: { summary: 'Mark notification as read', tags: ['Notifications'], responses: { 200: {} } }
      },
      '/api/calendar/link/{eventId}': {
        get: { summary: 'Get Google Calendar Link', tags: ['Calendar'], security: [], responses: { 200: {} } }
      },
      '/api/gamification/leaderboard': {
        get: { summary: 'Get Gamification Leaderboard', tags: ['Gamification'], security: [], responses: { 200: {} } }
      },
      '/api/gamification/users/me/achievements': {
        get: { summary: 'Get my badges', tags: ['Gamification'], responses: { 200: {} } }
      },
      '/api/chat/{eventId}': {
        get: { summary: 'Get chat history', tags: ['Chat'], responses: { 200: {} } }
      }
    }
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
