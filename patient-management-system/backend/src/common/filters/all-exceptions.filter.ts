import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body: any = exception.getResponse();
      message = typeof body === 'string' ? body : body.message ?? exception.message;
    } else if (exception?.driverError?.code === '23505') {
      status = 409; // unique violation
      message = 'Record already exists';
    } else if (exception?.name === 'QueryFailedError') {
      message = 'Database error';
      console.error(exception);
    } else {
      console.error(exception);
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      message: Array.isArray(message) ? message.join(', ') : message,
    });
  }
}