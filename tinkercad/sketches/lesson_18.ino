// 18-сабақ. Температура мен ылғалдылық сенсоры
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Ескерту: Tinkercad-та DHT11/DHT22 (температура + ылғалдылық) датчигі жоқ.
// Оның орнына TMP36 аналогтық температура датчигі алынды — ол тек температураны өлшейді.
// Қосылуы: сол аяқ — 5V, ортаңғы — A0, оң аяқ — GND.
// TMP36: U = 0,5 В болғанда 0 °C, әр 10 мВ = 1 °C.
// Симуляцияда датчикті басып, температураны жылжытқышпен өзгерт.
const int SENSOR = A0;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(SENSOR);           // 0–1023
  float voltage = raw * 5.0 / 1023.0;     // кернеу, В
  float tempC = (voltage - 0.5) * 100.0;  // температура, °C

  Serial.print("U = ");
  Serial.print(voltage);
  Serial.print(" V   T = ");
  Serial.print(tempC);
  Serial.println(" C");

  if (tempC > 30) {
    digitalWrite(LED_BUILTIN, HIGH);      // ыстық — ескерту шамы
  } else {
    digitalWrite(LED_BUILTIN, LOW);
  }
  delay(500);
}
