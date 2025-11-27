const express = require('express');
const router = express.Router();
const authService = require('../services/authService');

// Middleware para verificar autenticacion
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  next();
};

// Middleware para verificar 2FA
const require2FA = (req, res, next) => {
  if (!req.session.twoFactorVerified) {
    return res.redirect('/verify-2fa');
  }
  next();
};

// Pagina de inicio
router.get('/', (req, res) => {
  res.render('index', { user: req.session.userId });
});

// Formulario de registro
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// Procesar registro
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;
    
    if (password !== confirmPassword) {
      return res.render('register', { error: 'Las contraseñas no coinciden' });
    }
    
    const result = await authService.register(username, email, password);
    
    if (!result.success) {
      return res.render('register', { error: result.message });
    }
    
    res.redirect('/login?registered=true');
  } catch (error) {
    console.error('Error en registro:', error);
    res.render('register', { error: 'Error al registrar usuario' });
  }
});

// Formulario de login
router.get('/login', (req, res) => {
  res.render('login', { error: null, registered: req.query.registered });
});

// Procesar login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const result = await authService.login(username, password);
    
    if (!result.success) {
      return res.render('login', { error: result.message, registered: false });
    }
    
    req.session.userId = result.user.id;
    req.session.username = result.user.username;
    req.session.twoFactorVerified = false;
    
    // Si tiene 2FA habilitado, redirigir a verificacion
    if (result.user.twofa_enabled) {
      return res.redirect('/verify-2fa');
    }
    
    // Si no tiene 2FA, redirigir a configuracion
    res.redirect('/setup-2fa');
  } catch (error) {
    console.error('Error en login:', error);
    res.render('login', { error: 'Error al iniciar sesión', registered: false });
  }
});

// Configurar 2FA
router.get('/setup-2fa', requireAuth, async (req, res) => {
  try {
    const result = await authService.generateTwoFactorSecret(
      req.session.userId,
      req.session.username
    );
    
    res.render('setup-2fa', {
      qrCode: result.qrCode,
      secret: result.secret,
      error: null
    });
  } catch (error) {
    console.error('Error configurando 2FA:', error);
    res.render('setup-2fa', {
      qrCode: null,
      secret: null,
      error: 'Error al generar código 2FA. Por favor intenta de nuevo.'
    });
  }
});

// Verificar y activar 2FA
router.post('/setup-2fa', requireAuth, async (req, res) => {
  try {
    const { token } = req.body;
    
    const result = await authService.verifyTwoFactorToken(req.session.userId, token);
    
    if (!result.success) {
      return res.render('setup-2fa', { 
        error: 'Código incorrecto',
        qrCode: null,
        secret: null
      });
    }
    
    await authService.enableTwoFactor(req.session.userId);
    req.session.twoFactorVerified = true;
    
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error verificando 2FA:', error);
    res.status(500).send('Error al verificar 2FA');
  }
});

// Verificar 2FA en login
router.get('/verify-2fa', requireAuth, (req, res) => {
  res.render('verify-2fa', { error: null });
});

// Procesar verificacion 2FA
router.post('/verify-2fa', requireAuth, async (req, res) => {
  try {
    const { token } = req.body;
    
    const result = await authService.verifyTwoFactorToken(req.session.userId, token);
    
    if (!result.success) {
      return res.render('verify-2fa', { error: 'Código incorrecto' });
    }
    
    req.session.twoFactorVerified = true;
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error verificando 2FA:', error);
    res.render('verify-2fa', { error: 'Error al verificar código' });
  }
});

// Dashboard (protegido)
router.get('/dashboard', requireAuth, require2FA, async (req, res) => {
  try {
    const user = await authService.getUserById(req.session.userId);
    res.render('dashboard', { user });
  } catch (error) {
    console.error('Error cargando dashboard:', error);
    res.status(500).send('Error al cargar dashboard');
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
