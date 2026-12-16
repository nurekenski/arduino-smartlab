// 23-сабақ. OLED дисплей
// Ескерту: Tinkercad-та OLED (SSD1306) жоқ, сондықтан оның орнына
// дәл сол I2C шинасымен жұмыс істейтін LCD 16x2 (MCP23008, адрес 0x20) алынды.
// I2C — екі сым: SDA (A4) және SCL (A5). OLED-те де қосылу дәл осындай.
// Дисплей тек латын әріптері мен цифрларды көрсетеді.
#include <Adafruit_LiquidCrystal.h>

Adafruit_LiquidCrystal lcd(0);   // 0 → I2C адресі 0x20
int seconds = 0;

void setup() {
  lcd.begin(16, 2);
  lcd.setBacklight(1);
  lcd.print("I2C display");
}

void loop() {
  lcd.setCursor(0, 1);           // 2-жол, 1-баған
  lcd.print("Time: ");
  lcd.print(seconds);
  lcd.print(" s   ");
  delay(1000);
  seconds = seconds + 1;
}
