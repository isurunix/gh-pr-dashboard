package com.isurunix.ghdashboard.util;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class EncryptionUtilTest {

    private EncryptionUtil encryptionUtil;
    private static final String TEST_KEY = "12345678901234567890123456789012"; // Exactly 32 bytes for AES-256

    @BeforeEach
    void setUp() {
        encryptionUtil = new EncryptionUtil();
        ReflectionTestUtils.setField(encryptionUtil, "encryptionKey", TEST_KEY);
    }

    @Test
    void testEncryptDecrypt() throws Exception {
        // Given
        String plainText = "ghp_testtoken123456789";

        // When
        String encrypted = encryptionUtil.encrypt(plainText);
        String decrypted = encryptionUtil.decrypt(encrypted);

        // Then
        assertNotNull(encrypted);
        assertNotEquals(plainText, encrypted);
        assertEquals(plainText, decrypted);
    }

    @Test
    void testEncryptProducesDifferentOutput() throws Exception {
        // Given
        String plainText = "ghp_testtoken123456789";

        // When
        String encrypted1 = encryptionUtil.encrypt(plainText);
        String encrypted2 = encryptionUtil.encrypt(plainText);

        // Then - due to random IV, encrypted values should be different
        assertNotEquals(encrypted1, encrypted2);

        // But both should decrypt to the same value
        assertEquals(plainText, encryptionUtil.decrypt(encrypted1));
        assertEquals(plainText, encryptionUtil.decrypt(encrypted2));
    }

    @Test
    void testEncryptNullThrowsException() {
        assertThrows(Exception.class, () -> encryptionUtil.encrypt(null));
    }

    @Test
    void testDecryptNullThrowsException() {
        assertThrows(Exception.class, () -> encryptionUtil.decrypt(null));
    }

    @Test
    void testDecryptInvalidDataThrowsException() {
        assertThrows(Exception.class, () -> encryptionUtil.decrypt("invalid_encrypted_data"));
    }

    @Test
    void testEncryptEmptyString() throws Exception {
        // Given
        String plainText = "";

        // When
        String encrypted = encryptionUtil.encrypt(plainText);
        String decrypted = encryptionUtil.decrypt(encrypted);

        // Then
        assertEquals(plainText, decrypted);
    }

    @Test
    void testEncryptLongString() throws Exception {
        // Given
        String plainText = "ghp_" + "a".repeat(500);

        // When
        String encrypted = encryptionUtil.encrypt(plainText);
        String decrypted = encryptionUtil.decrypt(encrypted);

        // Then
        assertEquals(plainText, decrypted);
    }
}
