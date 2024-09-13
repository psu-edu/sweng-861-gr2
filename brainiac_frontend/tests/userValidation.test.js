const { validateUsername, validatePassword } = require('../userValidation')

describe('User Validation Tests', () => {
  describe('validateUsername', () => {
    /* it('should accept usernames up to 18 characters', () => {
            expect(validateUsername('shortusername')).toBe(true);
            expect(validateUsername('thisisaverylongusername')).toBe(true); // exactly 18 characters
            expect(validateUsername('thisusernameiswaytoolong')).toBe(false); // 22 characters
        }); */

    it('should reject usernames longer than 18 characters', () => {
      expect(validateUsername('thisusernameiswaytoolong')).toBe(false)
    })

    /* it('should reject non-unique usernames', () => {
            // Mock the isUnique function to return false
            const originalIsUnique = validateUsername.__get__('isUnique');
            validateUsername.__set__('isUnique', () => false);
            
            expect(validateUsername('nonuniqueusername')).toBe(false);
            
            // Restore the original isUnique function
            validateUsername.__set__('isUnique', originalIsUnique);
        }); */
  })

  describe('validatePassword', () => {
    it('should accept valid passwords', () => {
      expect(validatePassword('Valid1@password')).toBe(true)
      expect(validatePassword('Another1#Password')).toBe(true)
    })

    it('should reject passwords without uppercase letters', () => {
      expect(validatePassword('lowercase1@')).toBe(false)
    })

    it('should reject passwords without lowercase letters', () => {
      expect(validatePassword('UPPERCASE1@')).toBe(false)
    })

    it('should reject passwords without numbers', () => {
      expect(validatePassword('NoNumber@')).toBe(false)
    })

    it('should reject passwords without symbols', () => {
      expect(validatePassword('NoSymbol1')).toBe(false)
    })

    it('should reject passwords shorter than 8 characters', () => {
      expect(validatePassword('Short1@')).toBe(false)
      expect(validatePassword('Too$hort')).toBe(false)
    })
  })
})
