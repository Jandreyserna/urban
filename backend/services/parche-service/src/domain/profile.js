'use strict';

const { DomainError } = require('@urbano/shared');

/**
 * Entidad: Perfil social del usuario en Parche Pereirano.
 * Es una proyección local del usuario de Identidad: se crea perezosamente la primera vez
 * que el usuario interactúa con Parche (a partir de los datos del JWT).
 */
class Profile {
  constructor(props) {
    Object.assign(this, props);
  }

  static fromIdentity(user) {
    return new Profile({
      userId: user.id,
      displayName: user.name,
      bio: '',
      avatarUrl: null,
      coverUrl: null,
      city: 'Pereira',
    });
  }

  edit({ displayName, bio, avatarUrl, coverUrl, city }) {
    if (displayName !== undefined) {
      if (String(displayName).trim().length < 2) throw new DomainError('El nombre visible es demasiado corto');
      this.displayName = String(displayName).trim();
    }
    if (bio !== undefined) this.bio = String(bio).trim();
    if (avatarUrl !== undefined) this.avatarUrl = avatarUrl || null;
    if (coverUrl !== undefined) this.coverUrl = coverUrl || null;
    if (city !== undefined) this.city = String(city).trim();
  }

  toPersistence() {
    return {
      userId: this.userId,
      displayName: this.displayName,
      bio: this.bio,
      avatarUrl: this.avatarUrl,
      coverUrl: this.coverUrl,
      city: this.city,
    };
  }
}

module.exports = { Profile };
