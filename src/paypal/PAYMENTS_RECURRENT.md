# 💳 **Pagos Recurrentes con Cuenta Bancaria en PayPal**

## 🎯 **Descripción General**

Este módulo implementa **pagos recurrentes** usando la API de PayPal, permitiendo a los usuarios pagar suscripciones mensuales, anuales o personalizadas usando:

- ✅ **Cuenta bancaria** (ACH/Direct Debit)
- ✅ **Tarjeta de crédito/débito**
- ✅ **Saldo de PayPal**

## 🏦 **Configuración para Cuenta Bancaria**

### **1. Endpoint Específico para Cuenta Bancaria**

```http
POST /paypal/subscriptions/recurring-bank
```

### **2. Payload para Cuenta Bancaria**

```json
{
  "planId": "plan_mensual_99",
  "customerId": "user_12345",
  "applicationContext": {
    "returnUrl": "https://asedapp.com/success",
    "cancelUrl": "https://asedapp.com/cancel",
    "brandName": "ASED App",
    "locale": "es-ES"
  }
}
```

### **3. Configuración Automática**

El sistema automáticamente configura:
- `payerSelected: "PAY_FROM_ACCOUNT"` - Para cuenta bancaria
- `paymentMethodType: "BANK"` - Tipo de instrumento bancario
- `storeInVault: true` - Guardar método de pago
- `paymentType: "RECURRING"` - Indicar pago recurrente

## 💳 **Configuración para Tarjeta de Crédito**

### **1. Endpoint para Tarjeta**

```http
POST /paypal/subscriptions/recurring-card
```

### **2. Configuración Automática**

- `payerSelected: "PAYPAL"` - Para tarjeta
- `paymentMethodType: "PAYMENT_CARD"` - Tipo de instrumento
- `storeInVault: true` - Guardar tarjeta
- `paymentType: "RECURRING"` - Pago recurrente

## 🔄 **Flujo de Pagos Recurrentes**

### **Paso 1: Crear Plan de Suscripción**
```http
POST /paypal/plans
```

### **Paso 2: Crear Suscripción Recurrente**
```http
POST /paypal/subscriptions/recurring-bank
# o
POST /paypal/subscriptions/recurring-card
```

### **Paso 3: Usuario Completa el Pago**
- Usuario va al link de checkout
- Selecciona método de pago (cuenta bancaria/tarjeta)
- Autoriza el pago recurrente
- PayPal guarda el método de pago

### **Paso 4: Pagos Automáticos**
- PayPal debita automáticamente cada mes
- Notifica via webhooks
- Maneja fallos de pago automáticamente

## 📱 **Integración en Flutter**

### **1. Crear Suscripción Recurrente**

```dart
class PayPalService {
  static Future<Map<String, dynamic>> createRecurringSubscription({
    required String planId,
    required String customerId,
    required String paymentType, // 'bank' o 'card'
  }) async {
    final endpoint = paymentType == 'bank' 
      ? '/paypal/subscriptions/recurring-bank'
      : '/paypal/subscriptions/recurring-card';
    
    final response = await http.post(
      Uri.parse('$baseUrl$endpoint'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'planId': planId,
        'customerId': customerId,
        'applicationContext': {
          'returnUrl': 'https://asedapp.com/success',
          'cancelUrl': 'https://asedapp.com/cancel',
          'brandName': 'ASED App',
          'locale': 'es-ES',
        },
      }),
    );
    
    return jsonDecode(response.body);
  }
}
```

### **2. Abrir Checkout en WebView**

```dart
import 'package:webview_flutter/webview_flutter.dart';

class PayPalCheckoutPage extends StatefulWidget {
  final String checkoutUrl;
  
  @override
  _PayPalCheckoutPageState createState() => _PayPalCheckoutPageState();
}

class _PayPalCheckoutPageState extends State<PayPalCheckoutPage> {
  late WebViewController _controller;
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Pago con PayPal')),
      body: WebView(
        initialUrl: widget.checkoutUrl,
        javascriptMode: JavascriptMode.unrestricted,
        onWebViewCreated: (WebViewController controller) {
          _controller = controller;
        },
        navigationDelegate: (NavigationRequest request) {
          // Manejar redirecciones de éxito/cancelación
          if (request.url.contains('asedapp.com/success')) {
            Navigator.pop(context, 'success');
            return NavigationDecision.prevent;
          }
          if (request.url.contains('asedapp.com/cancel')) {
            Navigator.pop(context, 'cancelled');
            return NavigationDecision.prevent;
          }
          return NavigationDecision.navigate;
        },
      ),
    );
  }
}
```

## 🌐 **Integración Web**

### **1. Crear Suscripción**

```javascript
async function createRecurringSubscription(paymentType) {
  const endpoint = paymentType === 'bank' 
    ? '/paypal/subscriptions/recurring-bank'
    : '/paypal/subscriptions/recurring-card';
    
  const response = await fetch(`/api${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      planId: 'plan_mensual_99',
      customerId: 'user_12345',
      applicationContext: {
        returnUrl: 'https://asedapp.com/success',
        cancelUrl: 'https://asedapp.com/cancel',
        brandName: 'ASED App',
        locale: 'es-ES',
      },
    }),
  });
  
  const result = await response.json();
  
  if (result.success) {
    // Redirigir al checkout
    window.location.href = result.data.checkoutUrl;
  }
}
```

### **2. Botones de Pago**

```html
<button onclick="createRecurringSubscription('bank')" class="btn btn-primary">
  💳 Pagar con Cuenta Bancaria
</button>

<button onclick="createRecurringSubscription('card')" class="btn btn-secondary">
  🏦 Pagar con Tarjeta
</button>
```

## 🔧 **Configuración del Servidor**

### **1. Variables de Entorno**

```env
PAYPAL_CLIENT_ID=tu_client_id
PAYPAL_CLIENT_SECRET=tu_client_secret
PAYPAL_ENVIRONMENT=sandbox  # o 'live' para producción
```

### **2. Webhooks (Opcional)**

Para notificaciones en tiempo real:

```http
POST /paypal/webhooks
```

## 📊 **Manejo de Estados**

### **Estados de Suscripción**

- `CREATED` - Suscripción creada, pendiente de pago
- `ACTIVE` - Suscripción activa, pagos funcionando
- `SUSPENDED` - Suscripción suspendida por fallo de pago
- `CANCELLED` - Suscripción cancelada por el usuario
- `EXPIRED` - Suscripción expirada

### **Estados de Pago**

- `PENDING` - Pago pendiente
- `COMPLETED` - Pago completado
- `FAILED` - Pago fallido
- `REFUNDED` - Pago reembolsado

## 🚨 **Manejo de Errores**

### **Errores Comunes**

1. **Credenciales inválidas**
2. **Fondos insuficientes**
3. **Cuenta bancaria bloqueada**
4. **Tarjeta expirada**
5. **Límites de PayPal**

### **Estrategias de Reintento**

- Reintento automático en 3 días
- Notificación al usuario
- Opción de cambiar método de pago
- Suspensión temporal si falla múltiples veces

## 🔒 **Seguridad**

### **Buenas Prácticas**

- ✅ Validar entrada del usuario
- ✅ Usar HTTPS en producción
- ✅ Verificar webhooks de PayPal
- ✅ No almacenar datos sensibles
- ✅ Implementar rate limiting
- ✅ Logging de auditoría

## 📈 **Monitoreo y Analytics**

### **Métricas a Seguir**

- Tasa de conversión de suscripciones
- Tasa de fallo de pagos
- Métodos de pago más populares
- Churn rate de suscripciones
- Tiempo promedio de checkout

## 🎯 **Próximos Pasos**

1. **Implementar webhooks reales**
2. **Dashboard de gestión de suscripciones**
3. **Sistema de notificaciones**
4. **Reportes de facturación**
5. **Integración con contabilidad**

---

**¡Tu sistema de pagos recurrentes está listo para usar!** 🚀 