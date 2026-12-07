import 'reflect-metadata';
import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { BookingStatus, PaymentStatus, Role, SeatType } from '@prisma/client';
import { CreateBookingDto } from '../src/api/dto/booking.dto.ts';
import { CodeParamDto, IdParamDto } from '../src/api/dto/common.dto.ts';
import { AppError } from '../src/api/errors/app-error.ts';
import { transformAndValidate } from '../src/api/middlewares/validation.middleware.ts';
import { bookingRepository } from '../src/api/repositories/booking.repository.ts';
import { bookingService } from '../src/api/services/booking.service.ts';

describe('Сценарий 1: Оформление заказов и услуг (BookingService и DTO)', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  describe('createBooking', () => {
    it('успешно оформляет заказ, удаляет дубликаты мест и рассчитывает итоговую сумму', async () => {
      let capturedPayload: {
        userId: string;
        sessionId: string;
        seatIds: string[];
        bookingCode: string;
      } | null = null;

      mock.method(bookingRepository, 'createBookingTransaction', async (data) => {
        capturedPayload = data;
        return {
          id: 'booking-1',
          bookingCode: data.bookingCode,
          status: BookingStatus.CONFIRMED,
          paymentStatus: PaymentStatus.UNPAID,
          totalAmount: '1150.00',
          session: {
            id: 'session-1',
            movie: { id: 'movie-1', title: 'Интерстеллар' },
            hall: { id: 'hall-1', name: 'Зал 1 — IMAX' },
          },
          seats: [
            {
              seatId: 'seat-1',
              price: '500.00',
              seat: { row: 1, number: 4, seatType: SeatType.STANDARD },
            },
            {
              seatId: 'seat-2',
              price: '650.00',
              seat: { row: 3, number: 5, seatType: SeatType.VIP },
            },
          ],
        } as any;
      });

      const result = await bookingService.createBooking('user-1', {
        sessionId: 'session-1',
        seatIds: ['seat-1', 'seat-2', 'seat-1'],
        customerName: 'Дмитрий Соколов',
        customerEmail: 'customer@lumiere.ru',
        customerPhone: '+7 (999) 777-88-99',
      });

      assert.ok(capturedPayload);
      assert.deepEqual(capturedPayload.seatIds, ['seat-1', 'seat-2']);
      assert.equal(capturedPayload.userId, 'user-1');
      assert.match(
        capturedPayload.bookingCode,
        new RegExp(`^LUM-${new Date().getFullYear()}-\\d{4}$`)
      );

      assert.equal(result.bookingId, 'booking-1');
      assert.equal(result.bookingCode, capturedPayload.bookingCode);
      assert.equal(result.status, BookingStatus.CONFIRMED);
      assert.equal(result.paymentStatus, PaymentStatus.UNPAID);
      assert.equal(result.totalAmount, 1150);
      assert.equal(result.ticketsCount, 2);
      assert.deepEqual(result.seats, [
        { seatId: 'seat-1', row: 1, number: 4, seatType: SeatType.STANDARD, price: 500 },
        { seatId: 'seat-2', row: 3, number: 5, seatType: SeatType.VIP, price: 650 },
      ]);
    });

    it('возвращает 404 SESSION_NOT_FOUND, если сеанс не существует', async () => {
      mock.method(bookingRepository, 'createBookingTransaction', async () => {
        throw new AppError(404, 'SESSION_NOT_FOUND', 'Сеанс не найден');
      });

      await assert.rejects(
        () =>
          bookingService.createBooking('user-1', {
            sessionId: 'missing-session',
            seatIds: ['seat-1'],
            customerName: 'Иван',
            customerEmail: 'ivan@example.com',
            customerPhone: '+79990001122',
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'SESSION_NOT_FOUND'
      );
    });

    it('возвращает 400 SESSION_UNAVAILABLE, если продажа на сеанс закрыта или отменена', async () => {
      mock.method(bookingRepository, 'createBookingTransaction', async () => {
        throw new AppError(400, 'SESSION_UNAVAILABLE', 'Продажа билетов на данный сеанс закрыта');
      });

      await assert.rejects(
        () =>
          bookingService.createBooking('user-1', {
            sessionId: 'closed-session',
            seatIds: ['seat-1'],
            customerName: 'Иван',
            customerEmail: 'ivan@example.com',
            customerPhone: '+79990001122',
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'SESSION_UNAVAILABLE'
      );
    });

    it('возвращает 400 INVALID_SEATS, если выбранные места не принадлежат залу сеанса', async () => {
      mock.method(bookingRepository, 'createBookingTransaction', async () => {
        throw new AppError(400, 'INVALID_SEATS', 'Некоторые выбранные места не найдены в зале сеанса');
      });

      await assert.rejects(
        () =>
          bookingService.createBooking('user-1', {
            sessionId: 'session-1',
            seatIds: ['wrong-seat'],
            customerName: 'Иван',
            customerEmail: 'ivan@example.com',
            customerPhone: '+79990001122',
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'INVALID_SEATS'
      );
    });

    it('возвращает 409 SEATS_ALREADY_BOOKED, если хотя бы одно место уже занято', async () => {
      mock.method(bookingRepository, 'createBookingTransaction', async () => {
        throw new AppError(409, 'SEATS_ALREADY_BOOKED', 'Одно или несколько выбранных мест уже заняты');
      });

      await assert.rejects(
        () =>
          bookingService.createBooking('user-1', {
            sessionId: 'session-1',
            seatIds: ['seat-1'],
            customerName: 'Иван',
            customerEmail: 'ivan@example.com',
            customerPhone: '+79990001122',
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 409 && err.code === 'SEATS_ALREADY_BOOKED'
      );
    });
  });

  describe('getMyBookings и verifyByCode', () => {
    it('возвращает историю бронирований текущего пользователя', async () => {
      const mockOrders = [{ id: 'b-1', bookingCode: 'LUM-2026-1111' }];
      mock.method(bookingRepository, 'findByUserId', async (userId) => {
        assert.equal(userId, 'user-42');
        return mockOrders as any;
      });

      const result = await bookingService.getMyBookings('user-42');
      assert.deepEqual(result, mockOrders);
    });

    it('возвращает пустой массив, если у пользователя нет бронирований', async () => {
      mock.method(bookingRepository, 'findByUserId', async () => []);

      const result = await bookingService.getMyBookings('user-empty');
      assert.deepEqual(result, []);
    });

    it('находит бронирование по коду билета', async () => {
      const expected = { id: 'b-1', bookingCode: 'LUM-2026-7841', status: BookingStatus.CONFIRMED };
      mock.method(bookingRepository, 'findByCode', async (code) =>
        (code === 'LUM-2026-7841' ? expected : null) as any
      );

      const result = await bookingService.verifyByCode('LUM-2026-7841');
      assert.deepEqual(result, expected);
    });

    it('выбрасывает 404 BOOKING_NOT_FOUND при проверке несуществующего кода', async () => {
      mock.method(bookingRepository, 'findByCode', async () => null);

      await assert.rejects(
        () => bookingService.verifyByCode('LUM-0000-0000'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'BOOKING_NOT_FOUND'
      );
    });
  });

  describe('confirmPayment', () => {
    it('успешно подтверждает оплату активного неоплаченного заказа', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-1',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);
      const markPaidMock = mock.method(bookingRepository, 'markPaid', async (id) => ({
        id,
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      }) as any);

      const updated = await bookingService.confirmPayment('b-1');
      assert.equal(updated.paymentStatus, PaymentStatus.PAID);
      assert.equal(markPaidMock.mock.callCount(), 1);
    });

    it('выбрасывает 404 BOOKING_NOT_FOUND, если заказ не найден', async () => {
      mock.method(bookingRepository, 'findById', async () => null);

      await assert.rejects(
        () => bookingService.confirmPayment('missing'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'BOOKING_NOT_FOUND'
      );
    });

    it('выбрасывает 400 BOOKING_CANCELLED при попытке оплатить отменённый заказ', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-2',
        status: BookingStatus.CANCELLED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);

      await assert.rejects(
        () => bookingService.confirmPayment('b-2'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'BOOKING_CANCELLED'
      );
    });

    it('выбрасывает 409 ALREADY_PAID при повторной оплате заказа', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-3',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      }) as any);

      await assert.rejects(
        () => bookingService.confirmPayment('b-3'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 409 && err.code === 'ALREADY_PAID'
      );
    });
  });

  describe('cancelBooking', () => {
    it('позволяет зрителю отменить собственный неоплаченный заказ (wasPaid = false)', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-1',
        userId: 'user-1',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);
      const cancelMock = mock.method(
        bookingRepository,
        'cancelBookingTransaction',
        async (id, wasPaid) => ({
          id,
          status: BookingStatus.CANCELLED,
          paymentStatus: wasPaid ? PaymentStatus.REFUNDED : PaymentStatus.UNPAID,
        }) as any
      );

      const result = await bookingService.cancelBooking('b-1', 'user-1', Role.CUSTOMER);
      assert.equal(result.status, BookingStatus.CANCELLED);
      assert.equal(result.paymentStatus, PaymentStatus.UNPAID);
      assert.deepEqual(cancelMock.mock.calls[0].arguments, ['b-1', false]);
    });

    it('помечает платёж как REFUNDED при отмене оплаченного заказа (wasPaid = true)', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-2',
        userId: 'user-1',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      }) as any);
      const cancelMock = mock.method(
        bookingRepository,
        'cancelBookingTransaction',
        async (id, wasPaid) => ({
          id,
          status: BookingStatus.CANCELLED,
          paymentStatus: wasPaid ? PaymentStatus.REFUNDED : PaymentStatus.UNPAID,
        }) as any
      );

      const result = await bookingService.cancelBooking('b-2', 'user-1', Role.CUSTOMER);
      assert.equal(result.paymentStatus, PaymentStatus.REFUNDED);
      assert.deepEqual(cancelMock.mock.calls[0].arguments, ['b-2', true]);
    });

    it('разрешает кассиру и администратору отменять чужой заказ', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-3',
        userId: 'other-user',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);
      mock.method(bookingRepository, 'cancelBookingTransaction', async (id) => ({
        id,
        status: BookingStatus.CANCELLED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);

      const byCashier = await bookingService.cancelBooking('b-3', 'cashier-1', Role.CASHIER);
      const byAdmin = await bookingService.cancelBooking('b-3', 'admin-1', Role.ADMIN);
      assert.equal(byCashier.status, BookingStatus.CANCELLED);
      assert.equal(byAdmin.status, BookingStatus.CANCELLED);
    });

    it('запрещает зрителю (CUSTOMER) отменять чужой заказ с ошибкой 403 FORBIDDEN', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-3',
        userId: 'owner-user',
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);

      await assert.rejects(
        () => bookingService.cancelBooking('b-3', 'another-user', Role.CUSTOMER),
        (err: unknown) => err instanceof AppError && err.statusCode === 403 && err.code === 'FORBIDDEN'
      );
    });

    it('выбрасывает 404 BOOKING_NOT_FOUND при отмене несуществующего заказа', async () => {
      mock.method(bookingRepository, 'findById', async () => null);

      await assert.rejects(
        () => bookingService.cancelBooking('missing', 'admin-1', Role.ADMIN),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'BOOKING_NOT_FOUND'
      );
    });

    it('выбрасывает 409 ALREADY_CANCELLED при повторной отмене заказа', async () => {
      mock.method(bookingRepository, 'findById', async () => ({
        id: 'b-4',
        userId: 'user-1',
        status: BookingStatus.CANCELLED,
        paymentStatus: PaymentStatus.UNPAID,
      }) as any);

      await assert.rejects(
        () => bookingService.cancelBooking('b-4', 'user-1', Role.CUSTOMER),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 409 && err.code === 'ALREADY_CANCELLED'
      );
    });
  });

  describe('Валидация DTO бронирования (CreateBookingDto, CodeParamDto, IdParamDto)', () => {
    it('нормализует валидные данные заказа и удаляет лишние поля (whitelist)', async () => {
      const dto = await transformAndValidate(CreateBookingDto, {
        sessionId: '  session-1  ',
        seatIds: ['seat-1', 'seat-2'],
        customerName: '  Анна Петрова  ',
        customerEmail: '  ANNA@Example.RU  ',
        customerPhone: '  +7 999 123-45-67  ',
        unexpectedField: 'should-be-stripped',
      });

      assert.equal(dto.sessionId, 'session-1');
      assert.deepEqual(dto.seatIds, ['seat-1', 'seat-2']);
      assert.equal(dto.customerName, 'Анна Петрова');
      assert.equal(dto.customerEmail, 'anna@example.ru');
      assert.equal(dto.customerPhone, '+7 999 123-45-67');
      assert.equal('unexpectedField' in dto, false);
    });

    it('отклоняет заказ с пустым массивом мест, некорректным email и коротким телефоном', async () => {
      await assert.rejects(
        () =>
          transformAndValidate(CreateBookingDto, {
            sessionId: '   ',
            seatIds: [],
            customerName: '',
            customerEmail: 'not-an-email',
            customerPhone: '123',
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          assert.equal(err.code, 'VALIDATION_ERROR');
          const details = err.details as Array<{ field: string }>;
          const fields = new Set(details.map((d) => d.field));
          assert.ok(fields.has('sessionId'));
          assert.ok(fields.has('seatIds'));
          assert.ok(fields.has('customerName'));
          assert.ok(fields.has('customerEmail'));
          assert.ok(fields.has('customerPhone'));
          return true;
        }
      );
    });

    it('отклоняет пустые идентификаторы и коды бронирования в параметрах маршрута', async () => {
      await assert.rejects(
        () => transformAndValidate(CodeParamDto, { code: '   ' }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
      );

      await assert.rejects(
        () => transformAndValidate(IdParamDto, { id: '' }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
      );
    });
  });
});
