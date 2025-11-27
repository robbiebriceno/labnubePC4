const bcrypt = require('bcrypt');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { pool } = require('../config/database');

class AuthService {
  // Registrar nuevo usuario
  async register(username, email, password) {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const [result] = await pool.execute(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );
      
      return { success: true, userId: result.insertId };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return { success: false, message: 'Usuario o email ya existe' };
      }
      throw error;
    }
  }

  // Login - Primer paso (usuario y contraseña)
  async login(username, password) {
    try {
      const [users] = await pool.execute(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      
      if (users.length === 0) {
        return { success: false, message: 'Usuario no encontrado' };
      }
      
      const user = users[0];
      const passwordMatch = await bcrypt.compare(password, user.password);
      
      if (!passwordMatch) {
        return { success: false, message: 'Contraseña incorrecta' };
      }
      
      return { 
        success: true, 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          twofa_enabled: user.twofa_enabled
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // Generar secret para 2FA
  async generateTwoFactorSecret(userId, username) {
    try {
      const secret = speakeasy.generateSecret({
        name: `Auth2FA (${username})`,
        length: 32
      });
      
      // Guardar secret en base de datos
      await pool.execute(
        'UPDATE users SET twofa_secret = ? WHERE id = ?',
        [secret.base32, userId]
      );
      
      // Generar QR code
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
      
      return {
        success: true,
        secret: secret.base32,
        qrCode: qrCodeUrl
      };
    } catch (error) {
      throw error;
    }
  }

  // Verificar codigo 2FA
  async verifyTwoFactorToken(userId, token) {
    try {
      const [users] = await pool.execute(
        'SELECT twofa_secret FROM users WHERE id = ?',
        [userId]
      );
      
      if (users.length === 0) {
        return { success: false, message: 'Usuario no encontrado' };
      }
      
      const secret = users[0].twofa_secret;
      
      if (!secret) {
        return { success: false, message: '2FA no configurado' };
      }
      
      const verified = speakeasy.totp.verify({
        secret: secret,
        encoding: 'base32',
        token: token,
        window: 2
      });
      
      return { success: verified };
    } catch (error) {
      throw error;
    }
  }

  // Habilitar 2FA
  async enableTwoFactor(userId) {
    try {
      await pool.execute(
        'UPDATE users SET twofa_enabled = TRUE WHERE id = ?',
        [userId]
      );
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  // Obtener usuario por ID
  async getUserById(userId) {
    try {
      const [users] = await pool.execute(
        'SELECT id, username, email, twofa_enabled FROM users WHERE id = ?',
        [userId]
      );
      
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();
