# Cybercrime Awareness Portal

**CyberDome** · [Visit the live website](https://cybercrime-awareness-portal.pages.dev/) · [Start learning](https://cybercrime-awareness-portal.pages.dev/learn/) · [Play Stickman Adventure](https://cybercrime-awareness-portal.pages.dev/simulations/stickman-game)

A message says your account will be blocked unless you act now. What would you check before tapping the link? This portal helps school and college students practise decisions like these through six lessons, an interactive story and an 18-question assessment.

![Desktop homepage with the cream sidebar, lesson progress and illustrated links to learning, simulations and the quiz](docs/images/home.png)

## Explore the portal

| Section | What you can do |
| --- | --- |
| [Learning Hub](https://cybercrime-awareness-portal.pages.dev/learn/) | Study phishing, UPI and online payment fraud, OTP scams, social engineering, identity theft and cyberbullying. Each lesson includes a fictional case study and a knowledge check. |
| [Stickman Adventure](https://cybercrime-awareness-portal.pages.dev/simulations/stickman-game) | Choose English or Malayalam. Protect an inbox, respond to calls and investigate a fake WhatsApp traffic challan in a fictional story worth up to 275 points. |
| [Quiz](https://cybercrime-awareness-portal.pages.dev/quiz/) | Answer 18 questions across the six topics, then review each answer and its explanation. |
| [Safety Toolkit](https://cybercrime-awareness-portal.pages.dev/toolkit/) | Look up practical steps for passwords, browsing, social media, mobile devices and payments. |
| [My Progress](https://cybercrime-awareness-portal.pages.dev/progress/) | Check completed lessons, your best game score and your latest quiz result. |

> **For learners:** Use made-up details in the simulation. The portal is for education only and cannot receive or investigate cybercrime complaints.

## A suggested learning path

You can open any section directly. For a classroom activity, start with the phishing lesson, ask students to explain one warning sign, then try the simulation together.

```mermaid
flowchart LR
    A[Choose a lesson] --> B[Read the case study]
    B --> C[Try the knowledge check]
    C -->|Review a mistake| B
    C -->|Apply what you learned| D[Play Stickman Adventure]
    D --> E[Take the quiz]
    E --> F[Review explanations]
    F -->|Revisit a topic| A
    classDef learn fill:#DFEEFB,stroke:#102945,color:#10243F
    classDef practice fill:#FFE3A4,stroke:#102945,color:#10243F
    class A,B,C learn
    class D,E,F practice
```

## Interface design

The portal uses warm cream backgrounds, midnight navy text and gold highlights. The desktop sidebar collapses to icons. At 900 pixels and below, a menu button opens the navigation drawer and the content uses the full screen width.

| Learning Hub | Stickman Adventure |
| --- | --- |
| ![Lesson cards with completion badges](docs/images/learning.png) | ![Stickman Adventure language selection in English and Malayalam](docs/images/game.png) |

<details>
<summary>View the mobile homepage</summary>

<img src="docs/images/mobile.png" width="320" alt="Mobile homepage with the menu, progress shortcut and stacked learning actions">

</details>

The portal uses a locally hosted [Inter font](cyberdome/assets/Inter-LICENSE.txt) and [WebP illustrations](cyberdome/assets/illustrations.webp). Stickman Adventure has its own stylesheet, artwork and [Kalam font](cyberdome/simulations/kalam-LICENSE.txt).

## How progress works

The sidebar counts **six lessons**. The overall percentage counts **eight activities**. Each completed lesson, a finished game and a submitted quiz count once. Scores do not affect the completion percentage.

```mermaid
flowchart TD
    L[Read the lesson and pass its quiz] -->|Completion date| S[(Browser localStorage)]
    G[Finish the game] -->|Best score| S
    Q[Submit the quiz] -->|Latest result| S
    S --> N[Sidebar — lessons out of 6]
    S --> P[My Progress — activities out of 8]
    style S fill:#FFE3A4,stroke:#102945,color:#10243F
    style N fill:#DFEEFB,stroke:#102945,color:#10243F
    style P fill:#DFEEFB,stroke:#102945,color:#10243F
```

For example, completing three lessons and finishing the game gives **3 of 6 lessons** in the sidebar and **50% overall**. Replaying the game can improve the best score. Scores from the previous 250-point edition appear separately and still count as a completed game. Retaking the quiz replaces the previous quiz result.

Use **Next** in the game header to move through scenes during a demonstration. Skipping an unfinished scored scene makes that run a practice run. You can review points earned, but the run does not count towards completion or change your saved best score.

Progress stays in the current browser profile for this site. There is no account or cross-device sync. The local preview and the hosted site have separate records. On a shared computer, use **My Progress → Reset progress** to clear the saved learning record before another student starts.

## Run locally

The site uses plain HTML, CSS and JavaScript. No package installation, build step or database is required.

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory cyberdome
```

Open [localhost on port 8000](http://127.0.0.1:8000/). On Windows, use `py` in place of `python` if needed. Press Ctrl+C to stop the server.

## Project structure

```text
cyberdome/                 Static site root
├── index.html             Homepage
├── about.html             Project background
├── resources.html         Help and reporting information
├── assets/                Illustrations, Inter font and licence
├── css/                   Shared portal, lesson and quiz styles
├── js/                    Navigation, lessons, quiz and progress logic
├── learn/                 Learning Hub and six lessons
├── simulations/           Simulation Lab and self-contained Stickman game
├── quiz/                  Assessment page
├── toolkit/               Safety checklists
└── progress/              Progress dashboard
docs/images/               README screenshots
```

## Hosting on Cloudflare Pages


The [live portal](https://cybercrime-awareness-portal.pages.dev/) serves the contents of `cyberdome/` at the site root. For a deployment from the repository root, use `cyberdome` as the output directory. The files are ready to serve without compilation. Keep the subdirectories intact so links, scripts, illustrations and fonts resolve correctly.

## Checking changes

- Open the homepage at desktop and phone widths. Check the sidebar, mobile drawer and keyboard navigation.
- Complete a lesson, reload and confirm that both progress displays update.
- Open the game in both languages. Finish a run and check that the best score appears on My Progress.
- In Scene 16, check the challan directly or inspect all five clues before verifying and reporting (+25). Try denying permissions and removing the simulated app before verifying (+10), then allowing access and reviewing recovery steps (0). The attachment, vehicle lookup and report are all simulated.
- Submit the quiz, review the explanations and restart it. Test progress reset in a separate browser profile to preserve your own record.

