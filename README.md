# Mimibot!~

Mimibot is a project that tries to bring your old plushies to new life by allow them to move around

In short, it's an RC car that is so flat, you can place most plushies on top of it to run around

(This project was originally made for just Mimikyu hence the name Mimibot :3)

DEMO VIDEO: https://www.youtube.com/watch?v=bowGjGGLlaE

## CADing (Thanks Hack Club Atlantis for helping me with this skill!~)

The CAD was done in about 2 days which I went through 2 iteration the first being too tall for me:

![alt text](assets/image.png)

So I went back and redesign the entire thing again from scratch and this was what I finished with which I was WAYYY more satisfied with:

![alt text](assets/image-2.png)

The exact measurement is a height of 30mm tall, 200mm long and can fit plushies of up to 180mm in diameter wide!~

UPDATE: Had to redesigned it again because my LiPo Battery charger came in the mail!~ So here's the newer version:
![alt text](assets/image-3.png)

UPDATE UPDATE: After printing it out, there was like 15 problems so I had to remodel it again ;-;
![alt text](assets/image-4.png)

This can be printed in any filament since it's modeled for indoors activities!~

NOTE: 
There's two different designs for this, one is for a powerbank(Mimibot) and the other is for charging (MimiBatt).
Just load the STEP file into any slicer and seperate the objects
For the tracks, they are in the tracks STEP file, you would need to print 42 copies and connect them using fillament!~

## Electronics

This car needs a few electronics

here's the BOM:

| Component | Quantity | Role & Notes |
| :--- | :---: | :--- |
| **TT Motors** | 2x | Controls both the left and right wheels |
| **ESP32-C3** | 1x | Brain of the machine, usually around 10-15 MYR/3-4 dollars |
| **L9110S Motor Driver** | 1x | Dual-channel H-bridge for both motors |
| ~**HC05**~ | 1x |~Bluetooth module, doesn't have to be HC05, HC04 works too although I find it a little bit more unstable.~ I HAVE LEARNED THAT THE ESP32C3 IS AMAZING AND HAS BLE TECHNOLOGY!!! so HC05 is not needed :3 |
| **Jumper Wires** | As needed | Mainly female-to-female (F2F) wires for module connections |
| **LiPo Battery** *(Optional)* | 2x | I'll be using 600mAh cells wired in parallel to make the build but you can use whatever you want! Just make sure it's connected in parallel if you use more than 1 battery! |
| **TP4056 Charger** *(Optional)* | 1x | Battery charging module for the mobile LiPo setup |


## The Techy stuff
The esp32, L9110s and the 2 motors are attached at the bottom of the rc car like this and 2 gears are fixed onto the shaft of the motors themself!

<img width="360" height="376" alt="image" src="https://github.com/user-attachments/assets/70dc4f07-fd06-4b49-a6a9-25d8babaaa01" />

While the tp4056 and lithium batteries are attached at the top

<img width="358" height="318" alt="image" src="https://github.com/user-attachments/assets/d1b7182c-4915-46b1-aaa2-681a5509d184" />

Here's the schematic of the entire project (the numbers indicate with pins connects with pins) except for the lithium batteries :p

<img width="747" height="738" alt="image" src="https://github.com/user-attachments/assets/6bfbfb85-3494-4dc1-8c00-e3f28ee7f6db" />


The motors should be connected to pins 3 and 2 for the first motor and pins 9 and 10 for the second, you can also change the variables RMOTOR_PIN, RMOTOR2_PIN, LMOTOR_PIN and LMOTOR2_PIN in the arduino sketch for different pin numbers!

The connection uses BLE with the indentifiers:\
#define SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"\
and\
#define CHARACTERISTIC_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"\

with the website sending the signals:
- Left
- Right
- Reverse
- Forward
- Stop

K that's all!~ Cya!~
