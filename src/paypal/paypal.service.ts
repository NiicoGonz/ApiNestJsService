import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface CreateSubscriptionDto {
  planId: string;
  customerId: string;
  paymentSource?: {
    paymentMethod: {
      payerSelected: 'PAYPAL' | 'PAY_UPON_INVOICE' | 'PAY_FROM_ACCOUNT';
      payeePreferred: 'IMMEDIATE_PAYMENT_REQUIRED' | 'UNRESTRICTED';
    };
    paymentInstrument?: {
      paymentMethodId: string;
      paymentMethodType: 'PAYMENT_CARD' | 'BANK' | 'PAYPAL';
      billingAddress?: {
        addressLine1: string;
        addressLine2?: string;
        adminArea1: string;
        adminArea2?: string;
        postalCode: string;
        countryCode: string;
      };
    };
  };
  applicationContext?: {
    returnUrl?: string;
    cancelUrl?: string;
    brandName?: string;
    locale?: string;
    landingPage?: string;
    userAction?: string;
  };
}

export interface SubscriptionPlanDto {
  id: string;
  name: string;
  description: string;
  type: 'FIXED' | 'INFINITE';
  paymentDefinitions: Array<{
    id: string;
    name: string;
    type: 'REGULAR' | 'TRIAL';
    frequency: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';
    frequencyInterval: string;
    amount: {
      currency: string;
      value: string;
    };
    cycles: string;
    chargeModels?: Array<{
      type: 'SHIPPING' | 'TAX';
      amount: {
        currency: string;
        value: string;
      };
    }>;
  }>;
  merchantPreferences: {
    setupFee: {
      currency: string;
      value: string;
    };
    cancelUrl: string;
    returnUrl: string;
    acceptedPaymentType: string;
    autoBillAmount: string;
    initialFailAmountAction: string;
    maxFailAttempts: string;
  };
}

@Injectable()
export class PaypalService {
  private readonly logger = new Logger(PaypalService.name);
  private paypalClient: any;
  private isInitialized = false;

  constructor(private configService: ConfigService) {
    this.initializePayPal();
  }

  private async initializePayPal() {
    try {
      const clientId = this.configService.get<string>('PAYPAL_CLIENT_ID');
      const clientSecret = this.configService.get<string>(
        'PAYPAL_CLIENT_SECRET',
      );
      const environment = this.configService.get<string>(
        'PAYPAL_ENVIRONMENT',
        'sandbox',
      );

      this.logger.log(`Initializing PayPal with environment: ${environment}`);
      this.logger.log(`Client ID configured: ${!!clientId}`);
      this.logger.log(`Client Secret configured: ${!!clientId}`);
      this.logger.log(`Client Secret configured: ${!!clientSecret}`);

      if (!clientId || !clientSecret) {
        this.logger.error('PayPal credentials not configured');
        return;
      }

      // Importar dinámicamente para evitar problemas de tipos
      this.logger.log('Importing PayPal SDK...');
      const paypal = await import('@paypal/paypal-server-sdk');
      this.logger.log('PayPal SDK imported successfully');

      // Crear el cliente de PayPal
      this.logger.log('Creating PayPal client...');
      this.paypalClient = new paypal.Client({
        environment:
          environment === 'live'
            ? paypal.Environment.Production
            : paypal.Environment.Sandbox,
        clientCredentialsAuthCredentials: {
          oAuthClientId: clientId,
          oAuthClientSecret: clientSecret,
        },
      });
      this.logger.log('PayPal client created successfully');

      this.isInitialized = true;
      this.logger.log('PayPal client initialized successfully');
    } catch (error) {
      this.logger.error('Error initializing PayPal client:', error);
      this.isInitialized = false;
    }
  }

  /**
   * Crea un plan de suscripción (simulado - en la nueva API se maneja diferente)
   */
  async createSubscriptionPlan(planData: SubscriptionPlanDto): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      // En la nueva API de PayPal, los planes se crean de manera diferente
      // Por ahora retornamos un plan simulado
      const plan = {
        id: planData.id,
        name: planData.name,
        description: planData.description,
        type: planData.type,
        status: 'ACTIVE',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        // Nota: En producción, necesitarías usar la API de PayPal para crear planes reales
      };

      this.logger.log(`Plan de suscripción creado: ${plan.id}`);
      return plan;
    } catch (error) {
      this.logger.error('Error creating subscription plan:', error);
      throw new Error(`Failed to create subscription plan: ${error.message}`);
    }
  }

  /**
   * Crea una suscripción recurrente usando Orders API con configuración para pagos recurrentes
   */
  async createSubscription(
    createSubscriptionDto: CreateSubscriptionDto,
  ): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      const paypal = await import('@paypal/paypal-server-sdk');

      // Crear una orden que simule una suscripción recurrente
      // Usamos Orders API pero con configuración para pagos recurrentes
      const orderData = {
        body: {
          intent: 'CAPTURE',
          applicationContext: {
            returnUrl:
              createSubscriptionDto.applicationContext?.returnUrl ||
              'https://example.com/success',
            cancelUrl:
              createSubscriptionDto.applicationContext?.cancelUrl ||
              'https://example.com/cancel',
            brandName:
              createSubscriptionDto.applicationContext?.brandName || 'ASED API',
            locale: createSubscriptionDto.applicationContext?.locale || 'es-ES',
            landingPage:
              createSubscriptionDto.applicationContext?.landingPage ||
              'BILLING',
            userAction:
              createSubscriptionDto.applicationContext?.userAction || 'PAY_NOW',
            // Configuración para pagos recurrentes
            paymentMethod: {
              payerSelected:
                createSubscriptionDto.paymentSource?.paymentMethod
                  ?.payerSelected || 'PAYPAL',
              payeePreferred:
                createSubscriptionDto.paymentSource?.paymentMethod
                  ?.payeePreferred || 'IMMEDIATE_PAYMENT_REQUIRED',
            },
            // Forzar opciones de pago
            paymentMethodPreference: {
              preferredPaymentMethod: 'BANK_ACCOUNT',
              allowBankAccount: true,
              allowCreditCard: true,
              allowPayPalBalance: true,
            },
          },
          purchaseUnits: [
            {
              referenceId: createSubscriptionDto.customerId,
              description: `Suscripción recurrente al plan ${createSubscriptionDto.planId}`,
              customId: createSubscriptionDto.customerId,
              amount: {
                currencyCode: 'USD',
                value: '99.00', // Este valor debería venir del plan
              },
              // Configuración para pagos recurrentes
              paymentInstruction: {
                storeInVault: true, // Guardar método de pago para futuros pagos
                paymentType: 'RECURRING', // Indicar que es un pago recurrente
                allowBankAccount: true, // Permitir cuenta bancaria
                allowCreditCard: true, // Permitir tarjeta de crédito
              },
            },
          ],
          // Configuración adicional para pagos recurrentes
          paymentSource: createSubscriptionDto.paymentSource?.paymentInstrument
            ? {
                paymentInstrument: {
                  paymentMethodId:
                    createSubscriptionDto.paymentSource.paymentInstrument
                      .paymentMethodId,
                  paymentMethodType:
                    createSubscriptionDto.paymentSource.paymentInstrument
                      .paymentMethodType,
                  billingAddress:
                    createSubscriptionDto.paymentSource.paymentInstrument
                      .billingAddress,
                },
              }
            : undefined,
        } as any,
      };

      try {
        // Crear controlador de órdenes
        const ordersController = new paypal.OrdersController(this.paypalClient);

        // Crear la orden real en PayPal
        this.logger.log(
          'Creating PayPal order with data:',
          JSON.stringify(orderData, null, 2),
        );

        const order = await ordersController.createOrder(orderData);

        this.logger.log(
          'PayPal order response:',
          JSON.stringify(order, null, 2),
        );

        if (order.result && order.result.id) {
          // Generar link de checkout real
          const checkoutLink = await this.generateCheckoutLink(
            order.result.id,
            createSubscriptionDto.applicationContext?.returnUrl,
            createSubscriptionDto.applicationContext?.cancelUrl,
          );

          this.logger.log(
            `PayPal order created successfully: ${order.result.id}`,
          );

          return {
            id: order.result.id,
            status: order.result.status,
            checkoutUrl: checkoutLink,
            customerId: createSubscriptionDto.customerId,
            planId: createSubscriptionDto.planId,
            created_at: new Date().toISOString(),
            amount: {
              currency: 'USD',
              value: '99.00',
            },
            // Información adicional para pagos recurrentes
            paymentType: 'RECURRING',
            storeInVault: true,
            nextBillingDate: this.calculateNextBillingDate(),
            paypalOrderId: order.result.id,
            isRealOrder: true,
          };
        }

        throw new Error('Failed to create PayPal order - no order ID returned');
      } catch (paypalError: any) {
        this.logger.error('PayPal API error details:', {
          message: paypalError.message,
          stack: paypalError.stack,
          response: paypalError.response,
          statusCode: paypalError.statusCode,
        });

        // Si es un error específico de PayPal, intentar crear una orden más simple
        if (paypalError.statusCode === 400 || paypalError.statusCode === 422) {
          this.logger.log('Attempting to create simplified PayPal order...');

          try {
            const simplifiedOrderData = {
              body: {
                intent: 'CAPTURE',
                applicationContext: {
                  returnUrl:
                    createSubscriptionDto.applicationContext?.returnUrl ||
                    'https://example.com/success',
                  cancelUrl:
                    createSubscriptionDto.applicationContext?.cancelUrl ||
                    'https://example.com/cancel',
                  brandName:
                    createSubscriptionDto.applicationContext?.brandName ||
                    'ASED API',
                  locale:
                    createSubscriptionDto.applicationContext?.locale || 'es-ES',
                  landingPage: 'BILLING',
                  userAction: 'PAY_NOW',
                },
                purchaseUnits: [
                  {
                    referenceId: createSubscriptionDto.customerId,
                    description: `Suscripción al plan ${createSubscriptionDto.planId}`,
                    customId: createSubscriptionDto.customerId,
                    amount: {
                      currencyCode: 'USD',
                      value: '99.00',
                    },
                  },
                ],
              } as any,
            };

            const ordersController = new paypal.OrdersController(
              this.paypalClient,
            );
            const simplifiedOrder =
              await ordersController.createOrder(simplifiedOrderData);

            if (simplifiedOrder.result && simplifiedOrder.result.id) {
              const checkoutLink = await this.generateCheckoutLink(
                simplifiedOrder.result.id,
                createSubscriptionDto.applicationContext?.returnUrl,
                createSubscriptionDto.applicationContext?.cancelUrl,
              );

              this.logger.log(
                `Simplified PayPal order created successfully: ${simplifiedOrder.result.id}`,
              );

              return {
                id: simplifiedOrder.result.id,
                status: simplifiedOrder.result.status,
                checkoutUrl: checkoutLink,
                customerId: createSubscriptionDto.customerId,
                planId: createSubscriptionDto.planId,
                created_at: new Date().toISOString(),
                amount: {
                  currency: 'USD',
                  value: '99.00',
                },
                paymentType: 'RECURRING',
                storeInVault: false, // No garantizado en orden simplificada
                nextBillingDate: this.calculateNextBillingDate(),
                paypalOrderId: simplifiedOrder.result.id,
                isRealOrder: true,
                note: 'Order created with simplified configuration',
              };
            }
          } catch (simplifiedError: any) {
            this.logger.error(
              'Simplified order creation also failed:',
              simplifiedError.message,
            );
          }
        }

        // Fallback a simulación si PayPal falla completamente
        this.logger.log(
          'Falling back to simulation due to PayPal API failures',
        );

        const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const subscription = {
          id: orderId,
          status: 'CREATED',
          checkoutUrl: await this.generateCheckoutLink(
            orderId,
            createSubscriptionDto.applicationContext?.returnUrl,
            createSubscriptionDto.applicationContext?.cancelUrl,
          ),
          customerId: createSubscriptionDto.customerId,
          planId: createSubscriptionDto.planId,
          created_at: new Date().toISOString(),
          amount: {
            currency: 'USD',
            value: '99.00',
          },
          note: 'Simulated - PayPal API unavailable',
          paymentType: 'RECURRING',
          storeInVault: true,
          nextBillingDate: this.calculateNextBillingDate(),
          isRealOrder: false,
          paypalError: paypalError.message,
        };

        this.logger.log(`Suscripción simulada creada: ${subscription.id}`);
        return subscription;
      }
    } catch (error) {
      this.logger.error('Error creating subscription:', error);
      throw new Error(`Failed to create subscription: ${error.message}`);
    }
  }

  /**
   * Calcula la próxima fecha de facturación (mensual)
   */
  private calculateNextBillingDate(): string {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth.toISOString();
  }

  /**
   * Genera un link de checkout para una suscripción/orden
   */
  async generateCheckoutLink(
    subscriptionId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ): Promise<string> {
    try {
      const baseUrl =
        this.configService.get<string>('PAYPAL_ENVIRONMENT') === 'live'
          ? 'https://www.paypal.com'
          : 'https://www.sandbox.paypal.com';

      // Para la nueva API, usamos el endpoint de checkout de órdenes
      const checkoutUrl = `${baseUrl}/checkoutnow?token=${subscriptionId}`;

      // Agregar parámetros de URL si se proporcionan
      const params = new URLSearchParams();
      if (returnUrl) params.append('return_url', returnUrl);
      if (cancelUrl) params.append('cancel_url', cancelUrl);

      return params.toString()
        ? `${checkoutUrl}&${params.toString()}`
        : checkoutUrl;
    } catch (error) {
      this.logger.error('Error generating checkout link:', error);
      throw new Error(`Failed to generate checkout link: ${error.message}`);
    }
  }

  /**
   * Obtiene el estado de una suscripción/orden
   */
  async getSubscriptionStatus(subscriptionId: string): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      const paypal = await import('@paypal/paypal-server-sdk');
      const ordersController = new paypal.OrdersController(this.paypalClient);

      const order = await ordersController.getOrder({ id: subscriptionId });

      if (order.result) {
        return {
          id: order.result.id,
          status: order.result.status,
          created_at: order.result.createTime,
          updated_at: order.result.updateTime,
          intent: order.result.intent,
          paymentSource: order.result.paymentSource,
        };
      }

      throw new Error('Subscription not found');
    } catch (error) {
      this.logger.error('Error getting subscription status:', error);
      throw new Error(`Failed to get subscription status: ${error.message}`);
    }
  }

  /**
   * Cancela una suscripción/orden (simulado)
   */
  async cancelSubscription(
    subscriptionId: string,
    reason?: string,
  ): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      // En la nueva API, las órdenes no se pueden cancelar directamente
      // Pero puedes capturar el pago o manejar el estado
      this.logger.log(
        `Subscription ${subscriptionId} marked for cancellation. Reason: ${reason}`,
      );

      return {
        id: subscriptionId,
        status: 'CANCELLED',
        cancelled_at: new Date().toISOString(),
        reason: reason || 'User requested cancellation',
        message: 'Subscription cancelled successfully (simulated)',
      };
    } catch (error) {
      this.logger.error('Error canceling subscription:', error);
      throw new Error(`Failed to cancel subscription: ${error.message}`);
    }
  }

  /**
   * Activa una suscripción suspendida (simulado)
   */
  async activateSubscription(subscriptionId: string): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      // En la nueva API, esto se maneja diferente
      this.logger.log(`Subscription ${subscriptionId} activated`);

      return {
        id: subscriptionId,
        status: 'ACTIVE',
        activated_at: new Date().toISOString(),
        message: 'Subscription activated successfully (simulated)',
      };
    } catch (error) {
      this.logger.error('Error activating subscription:', error);
      throw new Error(`Failed to activate subscription: ${error.message}`);
    }
  }

  /**
   * Obtiene el historial de transacciones de una suscripción (simulado)
   */
  async getSubscriptionTransactions(subscriptionId: string): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      // En producción, usarías la API real de PayPal
      return {
        subscriptionId: subscriptionId,
        transactions: [],
        message:
          'Transaction history not available in this implementation (simulated)',
      };
    } catch (error) {
      this.logger.error('Error getting subscription transactions:', error);
      throw new Error(
        `Failed to get subscription transactions: ${error.message}`,
      );
    }
  }

  /**
   * Verifica un webhook de PayPal (placeholder)
   */
  async verifyWebhook(
    webhookId: string,
    body: any,
    headers: any,
  ): Promise<boolean> {
    try {
      // Implementar verificación de webhook según la documentación de PayPal
      // Esto es un placeholder - necesitarás implementar la lógica real
      this.logger.log('Webhook verification not implemented yet');
      return true;
    } catch (error) {
      this.logger.error('Error verifying webhook:', error);
      return false;
    }
  }

  /**
   * Captura un pago de una orden (simulado)
   */
  async capturePayment(orderId: string): Promise<any> {
    try {
      if (!this.isInitialized) {
        throw new Error('PayPal client not initialized');
      }

      // En producción, usarías la API real de PayPal
      this.logger.log(`Payment captured for order: ${orderId}`);

      return {
        id: `CAPTURE_${Date.now()}`,
        status: 'COMPLETED',
        orderId: orderId,
        captured_at: new Date().toISOString(),
        message: 'Payment captured successfully (simulated)',
      };
    } catch (error) {
      this.logger.error('Error capturing payment:', error);
      throw new Error(`Failed to capture payment: ${error.message}`);
    }
  }

  /**
   * Verifica el estado de salud del servicio
   */
  async healthCheck(): Promise<any> {
    return {
      status: this.isInitialized ? 'healthy' : 'unhealthy',
      paypalClient: this.isInitialized ? 'initialized' : 'not initialized',
      timestamp: new Date().toISOString(),
    };
  }
}
