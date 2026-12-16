// 33-сабақ. Бағдарламалау, тестілеу және жетілдіру
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Жоба кодының үлгісі: сенсорды оқу → шешім қабылдау → әрекет.
// Serial Monitor арқылы әр қадамды тексеріп, қателерді түзет.

const int SENSOR_PIN = A0;   // сенсор
const int OUTPUT_PIN = 13;   // шығыс құрылғы
const int LIMIT = 500;       // шекті мән (тәжірибе арқылы таңда)

void setup() {
  Serial.begin(9600);
  pinMode(OUTPUT_PIN, OUTPUT);
}

void loop() {
  int value = analogRead(SENSOR_PIN);   // 1. Кіріс
  Serial.print("Man: ");
  Serial.println(value);

  if (value > LIMIT) {                  // 2. Өңдеу
    digitalWrite(OUTPUT_PIN, HIGH);     // 3. Шығыс
  } else {
    digitalWrite(OUTPUT_PIN, LOW);
  }
  delay(200);
}
