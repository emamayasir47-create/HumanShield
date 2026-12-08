TRAINING_MODULES = {

    # =====================================
    # PHISHING TRAINING
    # =====================================

    "Phishing": {
        "title": "Phishing Awareness Training",
        "category": "Phishing",
        "description": (
            "Learn how to identify and avoid phishing "
            "emails, messages, and malicious websites."
        ),
        "duration": "10 minutes",
        "difficulty": "Beginner",

        "objectives": [
            "Understand what phishing is.",
            "Identify suspicious emails and messages.",
            "Recognize fake websites and malicious links.",
            "Learn how to report phishing attempts."
        ],

        "lessons": [
            {
                "title": "What is Phishing?",
                "content": (
                    "Phishing is a cyberattack in which attackers "
                    "pretend to be trusted organizations or people "
                    "to steal passwords, financial information, "
                    "and other sensitive data."
                )
            },
            {
                "title": "Common Signs of Phishing",
                "content": (
                    "Phishing messages often contain urgent requests, "
                    "unexpected attachments, suspicious links, "
                    "unusual sender addresses, and requests for "
                    "personal information."
                )
            },
            {
                "title": "How to Identify Suspicious Links",
                "content": (
                    "Inspect the destination of a link before opening "
                    "it. Check the domain name carefully and avoid "
                    "websites that imitate trusted organizations."
                )
            },
            {
                "title": "How to Respond to Phishing",
                "content": (
                    "Do not click suspicious links or download "
                    "unexpected attachments. Verify the sender "
                    "through an independent trusted channel and "
                    "report the message."
                )
            }
        ],

        "example": {
            "scenario": (
                "You receive an email claiming that your bank "
                "account will be blocked unless you immediately "
                "verify your password through a provided link."
            ),
            "correct_action": (
                "Do not click the link. Contact your bank using "
                "its official website or verified phone number."
            )
        },

        "tips": [
            "Always verify the sender's email address.",
            "Never share passwords through email.",
            "Avoid unexpected attachments.",
            "Do not respond to urgent suspicious requests.",
            "Report phishing attempts immediately."
        ]
    },


    # =====================================
    # PASSWORD SECURITY TRAINING
    # =====================================

    "Password Security": {
        "title": "Password Security Training",
        "category": "Password Security",
        "description": (
            "Learn how to create, manage, and protect "
            "strong passwords and online accounts."
        ),
        "duration": "10 minutes",
        "difficulty": "Beginner",

        "objectives": [
            "Understand the importance of strong passwords.",
            "Recognize weak password practices.",
            "Learn how to use password managers.",
            "Understand multi-factor authentication."
        ],

        "lessons": [
            {
                "title": "Why Password Security Matters",
                "content": (
                    "Passwords protect online accounts and sensitive "
                    "information. Weak or reused passwords increase "
                    "the risk of unauthorized access."
                )
            },
            {
                "title": "Creating Strong Passwords",
                "content": (
                    "Use long, unique passwords of at least 15 "
                    "characters where possible. Random passwords "
                    "or passphrases are better than predictable "
                    "names, birthdays, and common words."
                )
            },
            {
                "title": "Password Managers",
                "content": (
                    "A trusted password manager can generate and "
                    "securely store unique passwords for different "
                    "accounts, reducing password reuse."
                )
            },
            {
                "title": "Multi-Factor Authentication",
                "content": (
                    "Multi-factor authentication adds another "
                    "layer of protection beyond passwords. "
                    "Use passkeys or security keys where available, "
                    "or an authenticator application."
                )
            }
        ],

        "example": {
            "scenario": (
                "You use the same password for your email, "
                "social media, and university accounts. "
                "One of these websites suffers a data breach."
            ),
            "correct_action": (
                "Replace the exposed password and change it on "
                "every account where it was reused. Use unique "
                "passwords and enable multi-factor authentication."
            )
        },

        "tips": [
            "Use long and unique passwords.",
            "Never reuse passwords across accounts.",
            "Use a trusted password manager.",
            "Enable multi-factor authentication.",
            "Change compromised passwords immediately."
        ]
    },


    # =====================================
    # SAFE BROWSING TRAINING
    # =====================================

    "Safe Browsing": {
        "title": "Safe Browsing Training",
        "category": "Safe Browsing",
        "description": (
            "Learn how to browse the internet safely and "
            "avoid malicious websites, downloads, and online threats."
        ),
        "duration": "10 minutes",
        "difficulty": "Beginner",

        "objectives": [
            "Identify suspicious websites.",
            "Understand HTTPS and browser security.",
            "Recognize unsafe downloads and pop-ups.",
            "Learn safe internet browsing practices."
        ],

        "lessons": [
            {
                "title": "Understanding Safe Browsing",
                "content": (
                    "Safe browsing involves protecting your device "
                    "and personal information while accessing "
                    "websites, downloading files, and using "
                    "online services."
                )
            },
            {
                "title": "HTTPS and Website Security",
                "content": (
                    "HTTPS encrypts communication between your "
                    "browser and a website. However, HTTPS alone "
                    "does not guarantee that a website is legitimate. "
                    "Always verify the domain name."
                )
            },
            {
                "title": "Avoiding Malicious Downloads",
                "content": (
                    "Download software only from official and "
                    "trusted sources. Avoid pirated software, "
                    "unknown browser extensions, and unexpected "
                    "download links."
                )
            },
            {
                "title": "Browser Updates and Public Wi-Fi",
                "content": (
                    "Keep your browser and operating system updated. "
                    "Avoid sensitive activities on untrusted networks "
                    "when possible, and never ignore certificate "
                    "or browser security warnings."
                )
            }
        ],

        "example": {
            "scenario": (
                "A website displays a pop-up claiming that "
                "your computer is infected and asks you to "
                "download an antivirus program immediately."
            ),
            "correct_action": (
                "Close the suspicious website without downloading "
                "anything. Use trusted security software to "
                "check your device."
            )
        },

        "tips": [
            "Verify website domain names.",
            "Never ignore browser security warnings.",
            "Download software from official sources.",
            "Keep browsers and operating systems updated.",
            "Avoid suspicious pop-ups and advertisements."
        ]
    },


    # =====================================
    # SOCIAL ENGINEERING TRAINING
    # =====================================

    "Social Engineering": {
        "title": "Social Engineering Awareness Training",
        "category": "Social Engineering",
        "description": (
            "Learn how attackers manipulate people into "
            "revealing confidential information or performing "
            "unsafe actions."
        ),
        "duration": "10 minutes",
        "difficulty": "Beginner",

        "objectives": [
            "Understand social engineering attacks.",
            "Recognize impersonation and manipulation.",
            "Protect confidential information.",
            "Learn how to verify suspicious requests."
        ],

        "lessons": [
            {
                "title": "What is Social Engineering?",
                "content": (
                    "Social engineering is the manipulation of "
                    "people into revealing sensitive information "
                    "or performing actions that compromise security."
                )
            },
            {
                "title": "Common Social Engineering Techniques",
                "content": (
                    "Common techniques include impersonation, "
                    "pretexting, baiting, phishing, and tailgating. "
                    "Attackers often exploit trust, fear, curiosity, "
                    "and urgency."
                )
            },
            {
                "title": "Recognizing Manipulation",
                "content": (
                    "Be cautious when someone creates unnecessary "
                    "urgency, claims authority, offers unexpected "
                    "rewards, or requests confidential information."
                )
            },
            {
                "title": "Protecting Sensitive Information",
                "content": (
                    "Verify identities through trusted channels "
                    "before sharing information. Never disclose "
                    "passwords or verification codes to someone "
                    "claiming to provide technical support."
                )
            }
        ],

        "example": {
            "scenario": (
                "Someone calls you claiming to be from your "
                "university's IT department and asks for your "
                "password to fix an account problem."
            ),
            "correct_action": (
                "Do not share your password. Contact the official "
                "IT department independently to verify the request."
            )
        },

        "tips": [
            "Verify identities before sharing information.",
            "Never share passwords or OTP codes.",
            "Do not trust unexpected requests blindly.",
            "Be cautious of urgency and pressure.",
            "Report suspicious interactions."
        ]
    }
}