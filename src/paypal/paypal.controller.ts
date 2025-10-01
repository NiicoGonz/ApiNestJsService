import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  PaypalService,
  CreateSubscriptionDto,
  SubscriptionPlanDto,
} from './paypal.service';

@Controller('paypal')
export class PaypalController {
  constructor(private readonly paypalService: PaypalService) {}

  /**
   * Crea un plan de suscripción
   */
  @Post('plans')
  @HttpCode(HttpStatus.CREATED)
  async createSubscriptionPlan(@Body() planData: SubscriptionPlanDto) {
    try {
      const plan = await this.paypalService.createSubscriptionPlan(planData);
      return {
        success: true,
        data: plan,
        message: 'Plan de suscripción creado exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al crear el plan de suscripción',
      };
    }
  }

  /**
   * Crea una suscripción recurrente
   */
  @Post('subscriptions')
  @HttpCode(HttpStatus.CREATED)
  async createSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    try {
      const subscription = await this.paypalService.createSubscription(
        createSubscriptionDto,
      );
      return {
        success: true,
        data: subscription,
        message: 'Suscripción creada exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al crear la suscripción',
      };
    }
  }

  /**
   * Crea una suscripción recurrente con cuenta bancaria
   */
  @Post('subscriptions/recurring-bank')
  async createRecurringBankSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    try {
      // Configurar para pagos con cuenta bancaria
      const bankSubscriptionDto = {
        ...createSubscriptionDto,
        paymentSource: {
          paymentMethod: {
            payerSelected: 'PAY_FROM_ACCOUNT' as const,
            payeePreferred: 'IMMEDIATE_PAYMENT_REQUIRED' as const,
          },
          paymentInstrument: {
            paymentMethodType: 'BANK' as const,
            // En producción, esto vendría del frontend
            paymentMethodId: `BANK_${Date.now()}`,
            billingAddress: {
              addressLine1: '123 Main St',
              adminArea1: 'CA',
              postalCode: '90210',
              countryCode: 'US',
            },
          },
        },
        applicationContext: {
          ...createSubscriptionDto.applicationContext,
          userAction: 'SUBSCRIBE_NOW',
          landingPage: 'BILLING',
        },
      };

      const subscription =
        await this.paypalService.createSubscription(bankSubscriptionDto);

      return {
        success: true,
        data: subscription,
        message:
          'Suscripción recurrente con cuenta bancaria creada exitosamente',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: 'Error al crear suscripción recurrente con cuenta bancaria',
      };
    }
  }

  /**
   * Crea una suscripción recurrente con tarjeta de crédito
   */
  @Post('subscriptions/recurring-card')
  async createRecurringCardSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    try {
      // Configurar para pagos con tarjeta de crédito
      const cardSubscriptionDto = {
        ...createSubscriptionDto,
        paymentSource: {
          paymentMethod: {
            payerSelected: 'PAYPAL' as const,
            payeePreferred: 'IMMEDIATE_PAYMENT_REQUIRED' as const,
          },
          paymentInstrument: {
            paymentMethodType: 'PAYMENT_CARD' as const,
            paymentMethodId: `CARD_${Date.now()}`,
            billingAddress: {
              addressLine1: '123 Main St',
              adminArea1: 'CA',
              postalCode: '90210',
              countryCode: 'US',
            },
          },
        },
        applicationContext: {
          ...createSubscriptionDto.applicationContext,
          userAction: 'SUBSCRIBE_NOW',
          landingPage: 'BILLING',
        },
      };

      const subscription =
        await this.paypalService.createSubscription(cardSubscriptionDto);

      return {
        success: true,
        data: subscription,
        message:
          'Suscripción recurrente con tarjeta de crédito creada exitosamente',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: 'Error al crear suscripción recurrente con tarjeta de crédito',
      };
    }
  }

  /**
   * Crea una suscripción recurrente forzando cuenta bancaria
   */
  @Post('subscriptions/force-bank-account')
  async createForceBankAccountSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    try {
      // Configurar para forzar cuenta bancaria
      const forceBankDto = {
        ...createSubscriptionDto,
        paymentSource: {
          paymentMethod: {
            payerSelected: 'PAY_FROM_ACCOUNT' as const,
            payeePreferred: 'IMMEDIATE_PAYMENT_REQUIRED' as const,
          },
          paymentInstrument: {
            paymentMethodType: 'BANK' as const,
            paymentMethodId: `FORCE_BANK_${Date.now()}`,
            billingAddress: {
              addressLine1: '123 Main St',
              adminArea1: 'CA',
              postalCode: '90210',
              countryCode: 'US',
            },
          },
        },
        applicationContext: {
          ...createSubscriptionDto.applicationContext,
          userAction: 'SUBSCRIBE_NOW',
          landingPage: 'BILLING',
          // Forzar opciones específicas
          paymentMethodPreference: {
            preferredPaymentMethod: 'BANK_ACCOUNT',
            allowBankAccount: true,
            allowCreditCard: false, // Solo cuenta bancaria
            allowPayPalBalance: false, // No saldo de PayPal
          },
        },
      };

      const subscription =
        await this.paypalService.createSubscription(forceBankDto);

      return {
        success: true,
        data: subscription,
        message:
          'Suscripción recurrente forzando cuenta bancaria creada exitosamente',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: 'Error al crear suscripción forzando cuenta bancaria',
      };
    }
  }

  /**
   * Obtiene el estado de una suscripción
   */
  @Get('subscriptions/:subscriptionId')
  async getSubscriptionStatus(@Param('subscriptionId') subscriptionId: string) {
    try {
      const subscription =
        await this.paypalService.getSubscriptionStatus(subscriptionId);
      return {
        success: true,
        data: subscription,
        message: 'Estado de suscripción obtenido exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al obtener el estado de la suscripción',
      };
    }
  }

  /**
   * Cancela una suscripción
   */
  @Delete('subscriptions/:subscriptionId')
  @HttpCode(HttpStatus.OK)
  async cancelSubscription(
    @Param('subscriptionId') subscriptionId: string,
    @Body() body: { reason?: string },
  ) {
    try {
      const result = await this.paypalService.cancelSubscription(
        subscriptionId,
        body.reason,
      );
      return {
        success: true,
        data: result,
        message: 'Suscripción cancelada exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al cancelar la suscripción',
      };
    }
  }

  /**
   * Activa una suscripción suspendida
   */
  @Put('subscriptions/:subscriptionId/activate')
  @HttpCode(HttpStatus.OK)
  async activateSubscription(@Param('subscriptionId') subscriptionId: string) {
    try {
      const result =
        await this.paypalService.activateSubscription(subscriptionId);
      return {
        success: true,
        data: result,
        message: 'Suscripción activada exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al activar la suscripción',
      };
    }
  }

  /**
   * Obtiene el historial de transacciones de una suscripción
   */
  @Get('subscriptions/:subscriptionId/transactions')
  async getSubscriptionTransactions(
    @Param('subscriptionId') subscriptionId: string,
  ) {
    try {
      const transactions =
        await this.paypalService.getSubscriptionTransactions(subscriptionId);
      return {
        success: true,
        data: transactions,
        message: 'Transacciones obtenidas exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al obtener las transacciones',
      };
    }
  }

  /**
   * Genera un link de checkout para una suscripción
   */
  @Get('subscriptions/:subscriptionId/checkout')
  async generateCheckoutLink(
    @Param('subscriptionId') subscriptionId: string,
    @Query('returnUrl') returnUrl?: string,
    @Query('cancelUrl') cancelUrl?: string,
  ) {
    try {
      const checkoutLink = await this.paypalService.generateCheckoutLink(
        subscriptionId,
        returnUrl,
        cancelUrl,
      );
      return {
        success: true,
        data: {
          checkoutUrl: checkoutLink,
          subscriptionId: subscriptionId,
        },
        message: 'Link de checkout generado exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al generar el link de checkout',
      };
    }
  }

  /**
   * Endpoint para webhooks de PayPal
   */
  @Post('webhooks')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() body: any, @Headers() headers: any) {
    try {
      // Obtener el webhook ID del header
      const webhookId =
        headers['paypal-webhook-id'] || headers['paypal-webhook-id'];

      if (!webhookId) {
        return {
          success: false,
          error: 'Webhook ID not found',
          message: 'Webhook ID no encontrado en los headers',
        };
      }

      // Verificar el webhook
      const isValid = await this.paypalService.verifyWebhook(
        webhookId,
        body,
        headers,
      );

      if (!isValid) {
        return {
          success: false,
          error: 'Invalid webhook',
          message: 'Webhook inválido',
        };
      }

      // Procesar el webhook según el tipo de evento
      const eventType = body.event_type;

      // Aquí puedes implementar la lógica para manejar diferentes tipos de eventos
      // como PAYMENT.SALE.COMPLETED, BILLING.SUBSCRIPTION.ACTIVATED, etc.

      return {
        success: true,
        data: {
          eventType: eventType,
          processed: true,
        },
        message: 'Webhook procesado exitosamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al procesar el webhook',
      };
    }
  }

  /**
   * Endpoint de prueba para verificar la configuración
   */
  @Get('health')
  async healthCheck() {
    try {
      return {
        success: true,
        data: {
          status: 'healthy',
          timestamp: new Date().toISOString(),
          service: 'PayPal Integration',
        },
        message: 'Servicio PayPal funcionando correctamente',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error en el servicio PayPal',
      };
    }
  }

  /**
   * Endpoint de prueba para diagnosticar problemas de PayPal
   */
  @Get('test-paypal')
  async testPayPal() {
    try {
      const paypalService = this.paypalService as any;
      const health = await paypalService.healthCheck();

      return {
        success: true,
        data: {
          paypalHealth: health,
          environment: process.env.PAYPAL_ENVIRONMENT,
          clientIdConfigured: !!process.env.PAYPAL_CLIENT_ID,
          clientSecretConfigured: !!process.env.PAYPAL_CLIENT_SECRET,
          timestamp: new Date().toISOString(),
        },
        message: 'Diagnóstico de PayPal completado',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error en el diagnóstico de PayPal',
      };
    }
  }

  /**
   * Endpoint de prueba simple para verificar configuración
   */
  @Get('debug')
  async debug() {
    try {
      return {
        success: true,
        data: {
          environment: process.env.PAYPAL_ENVIRONMENT,
          clientIdLength: process.env.PAYPAL_CLIENT_ID?.length || 0,
          clientSecretLength: process.env.PAYPAL_CLIENT_SECRET?.length || 0,
          clientIdPrefix:
            process.env.PAYPAL_CLIENT_ID?.substring(0, 10) || 'N/A',
          timestamp: new Date().toISOString(),
        },
        message: 'Debug info retrieved',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error getting debug info',
      };
    }
  }

  /**
   * Endpoint para probar la inicialización de PayPal paso a paso
   */
  @Get('test-init')
  async testInit() {
    try {
      const paypalService = this.paypalService as any;

      // Verificar si el servicio está inicializado
      const isInitialized = paypalService.isInitialized;

      // Intentar crear una orden real de PayPal
      let paypalTestResult: any = null;
      let paypalError: any = null;

      try {
        // Importar PayPal SDK
        const paypal = await import('@paypal/paypal-server-sdk');

        // Crear cliente de prueba
        const testClient = new paypal.Client({
          environment: paypal.Environment.Sandbox,
          clientCredentialsAuthCredentials: {
            oAuthClientId: process.env.PAYPAL_CLIENT_ID || '',
            oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
          },
        });

        // Crear controlador de órdenes
        const ordersController = new paypal.OrdersController(testClient);

        // Crear orden de prueba
        const testOrder = await ordersController.createOrder({
          body: {
            intent: 'CAPTURE',
            purchaseUnits: [
              {
                amount: {
                  currencyCode: 'USD',
                  value: '1.00',
                },
              },
            ],
          } as any,
        });

        paypalTestResult = {
          success: true,
          orderId: testOrder.result?.id,
          status: testOrder.result?.status,
        };
      } catch (error: any) {
        paypalError = {
          message: error.message,
          stack: error.stack,
        };
      }

      return {
        success: true,
        data: {
          serviceInitialized: isInitialized,
          paypalTestResult,
          paypalError,
          timestamp: new Date().toISOString(),
        },
        message: 'PayPal initialization test completed',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: 'Error in PayPal initialization test',
      };
    }
  }
}
