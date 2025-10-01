# Módulo de PayPal - ASED API

Este módulo proporciona integración completa con PayPal para manejar suscripciones recurrentes y pagos.

## Características

- ✅ Creación de planes de suscripción
- ✅ Gestión de suscripciones recurrentes
- ✅ Generación de links de checkout
- ✅ Manejo de webhooks
- ✅ Gestión completa del ciclo de vida de suscripciones
- ✅ Soporte para sandbox y producción

## Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```bash
# Configuración de PayPal
PAYPAL_CLIENT_ID=your_paypal_client_id_here
PAYPAL_CLIENT_SECRET=your_paypal_client_secret_here
PAYPAL_ENVIRONMENT=sandbox  # o 'live' para producción
```

### Obtener Credenciales de PayPal

1. Ve a [PayPal Developer Dashboard](https://developer.paypal.com/)
2. Crea una cuenta o inicia sesión
3. Ve a "My Apps & Credentials"
4. Crea una nueva aplicación
5. Copia el Client ID y Client Secret

## Endpoints Disponibles

### 1. Crear Plan de Suscripción

```http
POST /paypal/plans
```

**Body:**
```json
{
  "id": "plan_monthly_99",
  "name": "Plan Mensual $99",
  "description": "Acceso completo mensual",
  "type": "INFINITE",
  "paymentDefinitions": [
    {
      "id": "payment_def_1",
      "name": "Pago Mensual",
      "type": "REGULAR",
      "frequency": "MONTH",
      "frequencyInterval": "1",
      "amount": {
        "currency": "USD",
        "value": "99.00"
      },
      "cycles": "0"
    }
  ],
  "merchantPreferences": {
    "setupFee": {
      "currency": "USD",
      "value": "0.00"
    },
    "cancelUrl": "https://tuapp.com/cancel",
    "returnUrl": "https://tuapp.com/success",
    "acceptedPaymentType": "INSTANTFUNDINGSOURCE",
    "autoBillAmount": "YES",
    "initialFailAmountAction": "CONTINUE",
    "maxFailAttempts": "3"
  }
}
```

### 2. Crear Suscripción

```http
POST /paypal/subscriptions
```

**Body:**
```json
{
  "planId": "P-XXXXXXXXXX",
  "customerId": "user_123",
  "applicationContext": {
    "returnUrl": "https://tuapp.com/success",
    "cancelUrl": "https://tuapp.com/cancel",
    "brandName": "Tu App",
    "locale": "es-ES"
  }
}
```

### 3. Generar Link de Checkout

```http
GET /paypal/subscriptions/{subscriptionId}/checkout?returnUrl=https://tuapp.com/success&cancelUrl=https://tuapp.com/cancel
```

### 4. Obtener Estado de Suscripción

```http
GET /paypal/subscriptions/{subscriptionId}
```

### 5. Cancelar Suscripción

```http
DELETE /paypal/subscriptions/{subscriptionId}
```

**Body:**
```json
{
  "reason": "Usuario solicitó cancelación"
}
```

### 6. Activar Suscripción

```http
PUT /paypal/subscriptions/{subscriptionId}/activate
```

### 7. Obtener Transacciones

```http
GET /paypal/subscriptions/{subscriptionId}/transactions
```

### 8. Webhook

```http
POST /paypal/webhooks
```

## Flujo de Integración

### 1. Crear Plan de Suscripción

```typescript
// Primero crea un plan de suscripción
const planData = {
  id: "plan_monthly_99",
  name: "Plan Mensual $99",
  description: "Acceso completo mensual",
  type: "INFINITE",
  paymentDefinitions: [
    {
      id: "payment_def_1",
      name: "Pago Mensual",
      type: "REGULAR",
      frequency: "MONTH",
      frequencyInterval: "1",
      amount: {
        currency: "USD",
        value: "99.00"
      },
      cycles: "0"
    }
  ],
  merchantPreferences: {
    setupFee: {
      currency: "USD",
      value: "0.00"
    },
    cancelUrl: "https://tuapp.com/cancel",
    returnUrl: "https://tuapp.com/success",
    acceptedPaymentType: "INSTANTFUNDINGSOURCE",
    autoBillAmount: "YES",
    initialFailAmountAction: "CONTINUE",
    maxFailAttempts: "3"
  }
};

const plan = await fetch('/paypal/plans', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(planData)
});
```

### 2. Crear Suscripción

```typescript
// Luego crea una suscripción usando el plan
const subscriptionData = {
  planId: "P-XXXXXXXXXX", // ID del plan creado
  customerId: "user_123",
  applicationContext: {
    returnUrl: "https://tuapp.com/success",
    cancelUrl: "https://tuapp.com/cancel",
    brandName: "Tu App",
    locale: "es-ES"
  }
};

const subscription = await fetch('/paypal/subscriptions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(subscriptionData)
});
```

### 3. Generar Link de Checkout

```typescript
// Finalmente genera el link de checkout
const checkoutResponse = await fetch(
  `/paypal/subscriptions/${subscription.id}/checkout?returnUrl=https://tuapp.com/success&cancelUrl=https://tuapp.com/cancel`
);

const { data: { checkoutUrl } } = await checkoutResponse.json();

// Redirige al usuario al checkout de PayPal
window.location.href = checkoutUrl;
```

## Integración con Flutter

### 1. Crear Suscripción desde Flutter

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class PayPalService {
  static const String baseUrl = 'https://tuapi.com';
  
  static Future<Map<String, dynamic>> createSubscription({
    required String planId,
    required String customerId,
    String? returnUrl,
    String? cancelUrl,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/paypal/subscriptions'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'planId': planId,
        'customerId': customerId,
        'applicationContext': {
          'returnUrl': returnUrl ?? 'https://tuapp.com/success',
          'cancelUrl': cancelUrl ?? 'https://tuapp.com/cancel',
          'brandName': 'Tu App',
          'locale': 'es-ES',
        },
      }),
    );
    
    return json.decode(response.body);
  }
  
  static Future<Map<String, dynamic>> generateCheckoutLink({
    required String subscriptionId,
    String? returnUrl,
    String? cancelUrl,
  }) async {
    final queryParams = <String, String>{};
    if (returnUrl != null) queryParams['returnUrl'] = returnUrl;
    if (cancelUrl != null) queryParams['cancelUrl'] = cancelUrl;
    
    final uri = Uri.parse('$baseUrl/paypal/subscriptions/$subscriptionId/checkout')
        .replace(queryParameters: queryParams);
    
    final response = await http.get(uri);
    return json.decode(response.body);
  }
}
```

### 2. Usar en Flutter

```dart
class SubscriptionPage extends StatefulWidget {
  @override
  _SubscriptionPageState createState() => _SubscriptionPageState();
}

class _SubscriptionPageState extends State<SubscriptionPage> {
  Future<void> _createSubscription() async {
    try {
      // Crear suscripción
      final subscription = await PayPalService.createSubscription(
        planId: 'P-XXXXXXXXXX',
        customerId: 'user_123',
        returnUrl: 'https://tuapp.com/success',
        cancelUrl: 'https://tuapp.com/cancel',
      );
      
      if (subscription['success']) {
        // Generar link de checkout
        final checkout = await PayPalService.generateCheckoutLink(
          subscriptionId: subscription['data']['id'],
          returnUrl: 'https://tuapp.com/success',
          cancelUrl: 'https://tuapp.com/cancel',
        );
        
        if (checkout['success']) {
          // Abrir checkout en navegador o WebView
          final checkoutUrl = checkout['data']['checkoutUrl'];
          // Usar url_launcher o webview_flutter para abrir la URL
        }
      }
    } catch (e) {
      print('Error: $e');
    }
  }
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Crear Suscripción')),
      body: Center(
        child: ElevatedButton(
          onPressed: _createSubscription,
          child: Text('Crear Suscripción'),
        ),
      ),
    );
  }
}
```

## Webhooks

Para recibir notificaciones de PayPal sobre cambios en suscripciones, configura un webhook en tu dashboard de PayPal:

1. Ve a "Webhooks" en tu dashboard de PayPal
2. Agrega la URL: `https://tuapi.com/paypal/webhooks`
3. Selecciona los eventos que quieres recibir:
   - `BILLING.SUBSCRIPTION.ACTIVATED`
   - `BILLING.SUBSCRIPTION.CANCELLED`
   - `BILLING.SUBSCRIPTION.EXPIRED`
   - `PAYMENT.SALE.COMPLETED`
   - `PAYMENT.SALE.DENIED`

## Manejo de Errores

Todos los endpoints retornan respuestas consistentes:

```json
{
  "success": true/false,
  "data": {...}, // Solo si success es true
  "error": "mensaje de error", // Solo si success es false
  "message": "mensaje descriptivo"
}
```

## Testing

### Sandbox vs Producción

- **Sandbox**: Usa `PAYPAL_ENVIRONMENT=sandbox` para pruebas
- **Producción**: Usa `PAYPAL_ENVIRONMENT=live` para usuarios reales

### Cuentas de Prueba

En sandbox, puedes usar estas cuentas de prueba:
- **Comprador**: sb-buyer@business.example.com
- **Vendedor**: sb-business@business.example.com

## Seguridad

- ✅ Verificación de webhooks
- ✅ Validación de entrada con class-validator
- ✅ Manejo seguro de errores
- ✅ Logging de todas las operaciones
- ✅ Configuración por variables de entorno

## Próximos Pasos

1. Configura las variables de entorno
2. Crea un plan de suscripción
3. Integra en tu aplicación Flutter
4. Configura webhooks para notificaciones
5. Prueba el flujo completo en sandbox
6. Migra a producción cuando esté listo 