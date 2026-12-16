// 6-сабақ. Айнымалылар және деректер типтері
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Айнымалылардың мәнін өзгертіп, нәтижесін бақыла.
int blinkTime = 300;     // мс (бүтін сан)
int count = 0;           // санауыш
float voltage = 4.8;     // бөлшек сан
bool ledOn = false;      // логикалық мән

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.print("Kerneu: ");
  Serial.println(voltage);
}

void loop() {
  ledOn = !ledOn;
  if (ledOn) {
    digitalWrite(13, HIGH);
    count = count + 1;
    Serial.println(count);
  } else {
    digitalWrite(13, LOW);
  }
  delay(blinkTime);
}
