"""Narration for "How the Rover Simulator Works" (for 11-13 year olds).

Each scene: (key, title, lines). Every line is spoken, shown as a caption, and
record.js times the on-screen actions to the start of each line.
"""

SCENES = [
    ("intro", "Meet the Rover Simulator", [
        "Hi! This is the Rover Simulator, a pretend VEX robot field that runs right in your web browser.",
        "You can build a robot, code it, drive it, and practice for competitions, all before you touch the real robot.",
        "It works on a Mac, a Chromebook, or an iPad. Let's take a tour!",
    ]),
    ("tour", "Finding your way around", [
        "The screen has three parts.",
        "On the left are three tabs: Robot, Code, and Drive.",
        "In the middle is the field, where your robot lives.",
        "And on the right is the robot's Brain screen, plus a list of every motor and sensor.",
    ]),
    ("build", "Pick or build a robot", [
        "Let's open the Robot tab. Here you can pick a robot, or build your own.",
        "Press New, and choose how to start: a simple robot, a four-motor robot, or a gear drive with a lift, like the A4V robot.",
        "The drawing shows your robot from above, with the port for every motor and sensor.",
        "Then you follow the steps, one at a time. Step one is the drive base: how many motors, which wheels, and which gears.",
        "In step four, Plug it in, you choose a port for every motor and sensor, just like plugging cables into a real Brain.",
        "A check mark means a step looks good. A warning sign means something needs fixing. Here, six drive motors break a competition rule!",
    ]),
    ("look", "Look around in 3D", [
        "To get a better look, press Focus field. The side panels tuck away, and the field gets big.",
        "Press Close-up to zoom in on the robot.",
        "Drag on the field to spin the camera around. Scroll or pinch to zoom.",
        "Chase cam follows behind the robot, and the 2D map shows the field from above.",
    ]),
    ("drive", "Drive it!", [
        "Time to drive! Press Start driving.",
        "On a computer, use the arrow keys. On an iPad, drag the joysticks on the controller.",
        "The left and right arrows turn the robot.",
        "Now let's grab a pin. L2 opens the claw. On a keyboard, that's Z.",
        "And L1 closes it. That's Q. Got it!",
        "R1 raises the lift. That's E. See how the two stages fold opposite ways, so the claw goes straight up?",
        "R2 lowers it again. That's C.",
    ]),
    ("code", "Write a program", [
        "Driving is fun, but in a match, the robot also has to drive all by itself. That's what code is for!",
        "Open the Code tab. Programs are written in Python, one of the languages VEXcode uses.",
        "The top part is the robot's setup. It tells the Brain which motor is plugged into which port.",
        "Below that, we tell the robot what to do: drive forward, turn, and raise the lift.",
        "Press Run, and the robot follows the program, one step at a time.",
        "The Console shows messages, and brain dot screen dot print writes on the Brain's screen, just like the real thing.",
    ]),
    ("mistake", "Mistakes help you learn", [
        "What if we make a mistake? Let's pretend we forgot about the gear train, and change two words.",
        "Press Run again. Now the motors are fighting each other, and the robot struggles to move.",
        "The simulator spots the problem and explains it: gears that touch turn opposite ways.",
        "On a real robot, a mistake like this could take a long time to find. Here, you learn it in seconds!",
    ]),
    ("compete", "Practice for Override", [
        "Getting ready for a competition? Choose the Override field.",
        "Driver Skills gives you sixty seconds to score as many points as you can.",
        "A practice match runs your autonomous code first. Then you drive, against a computer opponent.",
        "The scoreboard adds up the points for red and blue, just like a real match.",
    ]),
    ("tips", "Your turn!", [
        "Your robots are saved in your browser, so you can come back to them any time.",
        "Remember, the simulator is for practice. Always test on the real robot, and check the official game rules.",
        "Now it's your turn. Build it, code it, drive it, and have fun!",
    ]),
]
