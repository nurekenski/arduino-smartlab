// 25-сабақ. Servo моторды басқару
// Servo мотордың сигнал сымы 9-пинге жалғанған.
// Мотор 0° → 180° және кері қарай баяу бұрылады.
#include <Servo.h>

Servo motor;
int angle = 0;

void setup() {
  motor.attach(9);
  Serial.begin(9600);
}

void loop() {
  for (angle = 0; angle <= 180; angle += 5) {
    motor.write(angle);       // бұрышты орнату, градус
    Serial.println(angle);
    delay(40);
  }
  for (angle = 180; angle >= 0; angle -= 5) {
    motor.write(angle);
    delay(40);
  }
  delay(500);
}
