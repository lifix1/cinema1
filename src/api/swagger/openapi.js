export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Lumière Cinema REST API',
    version: '1.0.0',
    description:
      'REST API для сервиса онлайн-бронирования билетов кинотеатра Lumière Cinema с поддержкой ролевой модели доступа (RBAC).',
  },
  servers: [
    {
      url: '/',
      description: 'Текущий сервер API',
    },
  ],
  tags: [
    { name: 'Health', description: 'Диагностика состояния сервера и PostgreSQL' },
    { name: 'Auth', description: 'Регистрация, вход и профиль пользователя' },
    { name: 'Movies', description: 'Каталог фильмов и жанры' },
    { name: 'Halls', description: 'Кинозалы и схемы посадочных мест' },
    { name: 'Sessions', description: 'Расписание сеансов и доступность кресел' },
    { name: 'Bookings', description: 'Оформление, проверка, оплата и отмена бронирований' },
    { name: 'Reviews', description: 'Отзывы зрителей и модерация' },
    { name: 'TMDB', description: 'Прокси-маршруты для поиска и импорта фильмов из TMDB' },
    { name: 'Logs', description: 'Журнал ошибок приложения в MongoDB' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'VALIDATION_ERROR' },
          message: { type: 'string', example: 'Ошибка валидации входных данных' },
          details: { type: 'array', items: { type: 'object' } },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName'],
        properties: {
          email: { type: 'string', format: 'email', example: 'ivanov@mail.ru' },
          password: { type: 'string', minLength: 6, example: 'Password123!' },
          firstName: { type: 'string', example: 'Иван' },
          lastName: { type: 'string', example: 'Иванов' },
          phone: { type: 'string', example: '+7 (999) 123-45-67' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'customer@lumiere.ru' },
          password: { type: 'string', example: 'Password123!' },
        },
      },
      AdminPasscodeInput: {
        type: 'object',
        required: ['password'],
        properties: {
          password: { type: 'string', minLength: 6 },
        },
      },
      CreateMovieInput: {
        type: 'object',
        required: ['title', 'durationMinutes', 'releaseYear'],
        properties: {
          tmdbId: { type: 'integer', example: 603692 },
          title: { type: 'string', example: 'Джон Уик 4' },
          originalTitle: { type: 'string', example: 'John Wick: Chapter 4' },
          description: { type: 'string', example: 'Боевик о противостоянии Джона Уика Правлению Кланов.' },
          durationMinutes: { type: 'integer', example: 169 },
          releaseYear: { type: 'integer', example: 2023 },
          posterUrl: { type: 'string', format: 'uri' },
          backdropUrl: { type: 'string', format: 'uri' },
          ageRating: { type: 'string', example: '18+' },
          rating: { type: 'number', example: 8.2 },
          genreIds: { type: 'array', items: { type: 'integer' }, example: [1] },
        },
      },
      CreateHallInput: {
        type: 'object',
        required: ['name', 'rows', 'seatsPerRow'],
        properties: {
          name: { type: 'string', example: 'Зал 4 — Laser 4K' },
          rows: { type: 'integer', example: 5 },
          seatsPerRow: { type: 'integer', example: 8 },
          vipRows: { type: 'array', items: { type: 'integer' }, example: [5] },
          screenType: { type: 'string', example: 'Laser 4K' },
          soundSystem: { type: 'string', example: 'Dolby Atmos' },
        },
      },
      CreateSessionInput: {
        type: 'object',
        required: ['movieId', 'hallId', 'startTime', 'basePrice'],
        properties: {
          movieId: { type: 'string', format: 'uuid' },
          hallId: { type: 'string', format: 'uuid' },
          startTime: { type: 'string', format: 'date-time', example: '2026-12-01T19:00:00Z' },
          basePrice: { type: 'number', example: 650 },
          sessionType: {
            type: 'string',
            enum: ['FORMAT_2D', 'FORMAT_3D', 'FORMAT_IMAX'],
            default: 'FORMAT_2D',
          },
        },
      },
      CreateBookingInput: {
        type: 'object',
        required: ['sessionId', 'seatIds', 'customerName', 'customerEmail', 'customerPhone'],
        properties: {
          sessionId: { type: 'string', format: 'uuid' },
          seatIds: { type: 'array', items: { type: 'string', format: 'uuid' } },
          customerName: { type: 'string', example: 'Дмитрий Соколов' },
          customerEmail: { type: 'string', format: 'email', example: 'customer@lumiere.ru' },
          customerPhone: { type: 'string', example: '+7 (999) 777-88-99' },
        },
      },
      CreateReviewInput: {
        type: 'object',
        required: ['rating', 'text'],
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
          text: { type: 'string', example: 'Отличный фильм и звук в зале!' },
        },
      },
      ModerateReviewInput: {
        type: 'object',
        required: ['isPublished'],
        properties: {
          isPublished: { type: 'boolean', example: false },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Проверка работоспособности API и соединения с PostgreSQL',
        description: 'Доступ: Guest (Public)',
        responses: {
          200: { description: 'Сервер и БД доступны' },
          503: { description: 'База данных недоступна' },
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Регистрация нового зрителя',
        description: 'Доступ: Guest (Public)',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } },
          },
        },
        responses: {
          201: { description: 'Пользователь зарегистрирован, выдан JWT' },
          400: { description: 'Ошибка валидации' },
          409: { description: 'Email уже занят' },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Аутентификация пользователя по email и паролю',
        description: 'Доступ: Guest (Public)',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } },
          },
        },
        responses: {
          200: { description: 'Успешный вход, возврат JWT' },
          401: { description: 'Неверные учетные данные' },
        },
      },
    },
    '/api/v1/auth/admin-quick-status': {
      get: {
        tags: ['Auth'],
        summary: 'Статус доступности быстрого входа и первоначальной настройки администратора',
        description: 'Доступ: Guest (Public)',
        responses: {
          200: { description: 'Флаги состояния настройки администратора' },
        },
      },
    },
    '/api/v1/auth/admin-claim': {
      post: {
        tags: ['Auth'],
        summary: 'Первоначальная настройка пароля администратора',
        description: 'Доступно однократно, если пароль не задан в env и в БД ещё нет администратора',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AdminPasscodeInput' } },
          },
        },
        responses: {
          201: { description: 'Администратор создан, выдан JWT' },
          403: { description: 'Настройка через env уже активна' },
          409: { description: 'Администратор уже существует' },
        },
      },
    },
    '/api/v1/auth/admin-quick-login': {
      post: {
        tags: ['Auth'],
        summary: 'Быстрый вход администратора по паролю',
        description: 'Доступ: Guest (Public), проверка пароля выполняется на сервере',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AdminPasscodeInput' } },
          },
        },
        responses: {
          200: { description: 'Успешный вход администратора, возврат JWT' },
          401: { description: 'Неверный пароль администратора' },
          404: { description: 'Администратор ещё не настроен' },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Получение профиля текущего пользователя',
        description: 'Доступ: Customer, Cashier, Manager, Admin',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Профиль пользователя' },
          401: { description: 'Не авторизован' },
        },
      },
    },
    '/api/v1/movies': {
      get: {
        tags: ['Movies'],
        summary: 'Список фильмов с фильтрацией и пагинацией',
        description: 'Доступ: Guest (Public)',
        parameters: [
          { name: 'genreId', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: {
          200: { description: 'Пагинированный список фильмов' },
        },
      },
      post: {
        tags: ['Movies'],
        summary: 'Добавление нового фильма в каталог',
        description: 'Доступ: Manager, Admin',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateMovieInput' } },
          },
        },
        responses: {
          201: { description: 'Фильм добавлен' },
          401: { description: 'Не авторизован' },
          403: { description: 'Недостаточно прав' },
        },
      },
    },
    '/api/v1/movies/{id}': {
      get: {
        tags: ['Movies'],
        summary: 'Детальная карточка фильма',
        description: 'Доступ: Guest (Public)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Детальная информация о фильме' },
          404: { description: 'Фильм не найден' },
        },
      },
      delete: {
        tags: ['Movies'],
        summary: 'Удаление фильма из каталога',
        description: 'Доступ: Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Фильм удален' },
          403: { description: 'Требуется роль Admin' },
          404: { description: 'Фильм не найден' },
        },
      },
    },
    '/api/v1/genres': {
      get: {
        tags: ['Movies'],
        summary: 'Список всех жанров',
        description: 'Доступ: Guest (Public)',
        responses: {
          200: { description: 'Массив жанров' },
        },
      },
    },
    '/api/v1/halls': {
      get: {
        tags: ['Halls'],
        summary: 'Список активных кинозалов',
        description: 'Доступ: Guest (Public)',
        responses: {
          200: { description: 'Список залов' },
        },
      },
      post: {
        tags: ['Halls'],
        summary: 'Создание зала с автоматической генерацией кресел',
        description: 'Доступ: Admin',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateHallInput' } },
          },
        },
        responses: {
          201: { description: 'Зал и места созданы' },
          403: { description: 'Требуется роль Admin' },
        },
      },
    },
    '/api/v1/halls/{id}/seats': {
      get: {
        tags: ['Halls'],
        summary: 'Схема кресел выбранного зала',
        description: 'Доступ: Guest (Public)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Информация о зале и список кресел' },
          404: { description: 'Зал не найден' },
        },
      },
    },
    '/api/v1/sessions': {
      get: {
        tags: ['Sessions'],
        summary: 'Расписание сеансов',
        description: 'Доступ: Guest (Public)',
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', example: '2026-11-30' } },
          { name: 'movieId', in: 'query', schema: { type: 'string' } },
          { name: 'hallId', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Список сеансов' },
        },
      },
      post: {
        tags: ['Sessions'],
        summary: 'Добавление сеанса в расписание',
        description: 'Доступ: Manager, Admin',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateSessionInput' } },
          },
        },
        responses: {
          201: { description: 'Сеанс создан' },
          409: { description: 'Конфликт времени в выбранном зале' },
        },
      },
    },
    '/api/v1/sessions/{id}/seats-availability': {
      get: {
        tags: ['Sessions'],
        summary: 'Статус доступности кресел на сеанс',
        description: 'Доступ: Guest (Public)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Схема зала с флагами занятости и ценами' },
          404: { description: 'Сеанс не найден' },
        },
      },
    },
    '/api/v1/bookings': {
      post: {
        tags: ['Bookings'],
        summary: 'Создание бронирования билетов',
        description: 'Доступ: Customer, Cashier, Admin',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateBookingInput' } },
          },
        },
        responses: {
          201: { description: 'Бронирование создано' },
          409: { description: 'Выбранные места уже заняты' },
        },
      },
    },
    '/api/v1/bookings/my': {
      get: {
        tags: ['Bookings'],
        summary: 'История заказов текущего пользователя',
        description: 'Доступ: Customer, Admin',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Список заказов пользователя' },
        },
      },
    },
    '/api/v1/bookings/verify/{code}': {
      get: {
        tags: ['Bookings'],
        summary: 'Проверка бронирования по коду билета',
        description: 'Доступ: Cashier, Manager, Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string', example: 'LUM-2026-7841' } }],
        responses: {
          200: { description: 'Данные бронирования' },
          404: { description: 'Бронирование не найдено' },
        },
      },
    },
    '/api/v1/bookings/{id}/confirm-payment': {
      post: {
        tags: ['Bookings'],
        summary: 'Подтверждение оплаты бронирования',
        description: 'Доступ: Cashier, Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Оплата подтверждена' },
          409: { description: 'Заказ уже оплачен' },
        },
      },
    },
    '/api/v1/bookings/{id}/cancel': {
      post: {
        tags: ['Bookings'],
        summary: 'Отмена бронирования и освобождение мест',
        description: 'Доступ: Customer (свои брони), Cashier, Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Бронирование отменено' },
          403: { description: 'Чужое бронирование' },
        },
      },
    },
    '/api/v1/movies/{movieId}/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'Список опубликованных отзывов о фильме',
        description: 'Доступ: Guest (Public)',
        parameters: [{ name: 'movieId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Список отзывов' },
        },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Публикация отзыва о фильме',
        description: 'Доступ: Customer, Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'movieId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateReviewInput' } },
          },
        },
        responses: {
          201: { description: 'Отзыв сохранен' },
        },
      },
    },
    '/api/v1/reviews/{id}/moderate': {
      patch: {
        tags: ['Reviews'],
        summary: 'Модерация отзыва (публикация или скрытие)',
        description: 'Доступ: Manager, Admin',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ModerateReviewInput' } },
          },
        },
        responses: {
          200: { description: 'Статус публикации обновлен' },
        },
      },
    },
    '/api/v1/tmdb/trending': {
      get: {
        tags: ['TMDB'],
        summary: 'Список популярных фильмов дня из TMDB',
        description: 'Доступ: Guest (Public)',
        responses: {
          200: { description: 'Массив фильмов из трендов TMDB' },
          503: { description: 'Токен TMDB не настроен на сервере' },
        },
      },
    },
    '/api/v1/tmdb/search': {
      get: {
        tags: ['TMDB'],
        summary: 'Поиск фильмов в базе TMDB',
        description: 'Доступ: Guest (Public)',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string', example: 'Интерстеллар' } },
        ],
        responses: {
          200: { description: 'Результаты поиска TMDB' },
          400: { description: 'Отсутствует поисковый запрос' },
          503: { description: 'Токен TMDB не настроен на сервере' },
        },
      },
    },
    '/api/v1/tmdb/movies/{id}': {
      get: {
        tags: ['TMDB'],
        summary: 'Детальная информация о фильме из TMDB по ID',
        description: 'Доступ: Guest (Public)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 157336 } }],
        responses: {
          200: { description: 'Детали фильма TMDB' },
          503: { description: 'Токен TMDB не настроен на сервере' },
        },
      },
    },
    '/api/v1/logs/errors': {
      get: {
        tags: ['Logs'],
        summary: 'Получение журнала ошибок API из MongoDB',
        description: 'Доступ: Admin',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, minimum: 1, maximum: 100 } },
          { name: 'statusCode', in: 'query', schema: { type: 'integer', minimum: 100, maximum: 599 } },
          { name: 'errorCode', in: 'query', schema: { type: 'string', example: 'VALIDATION_ERROR' } },
        ],
        responses: {
          200: { description: 'Список записей об ошибках из MongoDB' },
          401: { description: 'Не авторизован' },
          403: { description: 'Требуется роль Admin' },
          503: { description: 'База данных MongoDB недоступна' },
        },
      },
    },
  },
};
