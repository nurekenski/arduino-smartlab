// 21-сабақ. Serial Monitor және деректерді бақылау
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Потенциометр — A0, жарықдиод — 9-пин (PWM, ~ белгісі бар).
// Бағдарлама өлшеулерді Serial Monitor-ға кесте түрінде шығарады:
// уақыт (мс), A0 мәні, кернеу (В), жарықдиод жарықтығы (0–255).
// Кеңес: Serial Monitor-дағы график батырмасымен мәндерді графикпен көр.
unsigned long t0;

void setup() {
  pinMode(A0, INPUT);
  pinMode(9, OUTPUT);
  Serial.begin(9600);
  Serial.println("time_ms\tA0\tvolt\tled");
  t0 = millis();
}

void loop() {
  int sensorValue = analogRead(A0);                    // 0–1023
  int outputValue = map(sensorValue, 0, 1023, 0, 255); // 0–255
  float volt = sensorValue * 5.0 / 1023.0;
  analogWrite(9, outputValue);

  Serial.print(millis() - t0);
  Serial.print("\t");
  Serial.print(sensorValue);
  Serial.print("\t");
  Serial.print(volt);
  Serial.print("\t");
  Serial.println(outputValue);
  delay(500);
}
