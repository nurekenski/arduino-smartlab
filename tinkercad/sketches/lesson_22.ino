// 22-сабақ. LCD дисплей
// LCD 16x2 (HD44780) 6 сыммен жалғанған: RS=12, E=11, D4=5, D5=4, D6=3, D7=2.
// Потенциометр — экранның контрастын реттейді.
// Дисплей тек латын әріптері мен цифрларды көрсетеді.
#include <LiquidCrystal.h>

LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
int seconds = 0;

void setup() {
  lcd.begin(16, 2);            // 16 баған, 2 жол
  lcd.print("Salem, 7-synyp!");
}

void loop() {
  lcd.setCursor(0, 1);         // 2-жолдың басы
  lcd.print("Uaqyt: ");
  lcd.print(seconds);
  lcd.print(" s   ");
  delay(1000);
  seconds = seconds + 1;
}
