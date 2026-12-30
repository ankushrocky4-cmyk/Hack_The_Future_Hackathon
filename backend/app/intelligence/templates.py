
from dataclasses import dataclass


@dataclass(frozen=True)
class DecisionSlot:

    id: str
    label: str
    category: str
    categories: tuple[str, ...]
    question: str
    weight: int
    pattern: str | None = None


COMMON_SLOTS = (
    DecisionSlot(
        "objective",
        "Project objective",
        "objective",
        ("objective", "deliverable"),
        "What is the main outcome you expect from this project?",
        15,
    ),
    DecisionSlot(
        "scope",
        "Deliverables and scope",
        "deliverable",
        ("deliverable", "feature"),
        "What deliverables and features must be included in the project?",
        20,
    ),
    DecisionSlot(
        "timeline",
        "Project deadline",
        "timeline",
        ("timeline",),
        "What is the exact date by which the project must be completed?",
        15,
    ),
    DecisionSlot(
        "budget",
        "Project budget",
        "budget",
        ("budget",),
        "What budget or cost constraints should we work within?",
        15,
    ),
    DecisionSlot(
        "ownership",
        "Project responsibilities",
        "responsibility",
        ("responsibility", "content"),
        "Who will provide the required content, assets and approvals?",
        10,
    ),
    DecisionSlot(
        "acceptance",
        "Acceptance criteria",
        "acceptance_criteria",
        ("acceptance_criteria",),
        "What conditions must be met for you to consider the project complete?",
        15,
    ),
)


WEBSITE_SLOTS = (
    DecisionSlot(
        "pages",
        "Website pages and structure",
        "deliverable",
        ("deliverable", "feature", "objective"),
        "Which pages or sections should the website include?",
        15,
        r"\b(pages?|homepage|landing page|sections?)\b",
    ),
    DecisionSlot(
        "design",
        "Design preferences",
        "design",
        ("design",),
        "Do you have specific design references, colours or branding guidelines?",
        5,
    ),
    DecisionSlot(
        "website_content",
        "Website text and content ownership",
        "content",
        ("content", "responsibility"),
        "Who will provide the website text and written content?",
        10,
        r"\b(text|copywriting|copy|written content|descriptions?)\b",
    ),
    DecisionSlot(
        "hosting",
        "Hosting and deployment",
        "deployment",
        ("deployment", "responsibility", "constraint"),
        "Who will arrange the domain, hosting and deployment?",
        10,
        r"\b(hosting|hosted|domain|deployment|deploy)\b",
    ),
)


MOBILE_APP_SLOTS = (
    DecisionSlot(
        "platform",
        "Supported mobile platforms",
        "constraint",
        ("constraint", "deliverable", "feature"),
        "Should the application support Android, iOS or both?",
        15,
        r"\b(android|ios|cross-platform)\b",
    ),
    DecisionSlot(
        "distribution",
        "Application distribution",
        "deployment",
        ("deployment", "responsibility"),
        "How should the application be distributed to its users?",
        10,
    ),
)


SOFTWARE_SLOTS = (
    DecisionSlot(
        "technical",
        "Technical constraints",
        "constraint",
        ("constraint",),
        "Are there any required technologies or technical constraints?",
        10,
    ),
    DecisionSlot(
        "deployment",
        "Deployment environment",
        "deployment",
        ("deployment",),
        "Where should the software be deployed or installed?",
        10,
    ),
)


DESIGN_SLOTS = (
    DecisionSlot(
        "brand",
        "Brand and design guidelines",
        "design",
        ("design",),
        "Are there existing brand guidelines or visual references?",
        10,
    ),
    DecisionSlot(
        "formats",
        "Required output formats",
        "deliverable",
        ("deliverable", "constraint"),
        "Which file formats and dimensions are required?",
        10,
        r"\b(pdf|png|jpg|jpeg|svg|eps|dimensions?|resolution)\b",
    ),
)


DATA_AI_SLOTS = (
    DecisionSlot(
        "dataset",
        "Dataset availability",
        "content",
        ("content", "responsibility", "constraint"),
        "What datasets are available, and who will provide them?",
        15,
        r"\b(dataset|training data|data source|csv)\b",
    ),
    DecisionSlot(
        "evaluation",
        "Evaluation metric",
        "acceptance_criteria",
        ("acceptance_criteria", "constraint"),
        "Which evaluation metrics or performance targets should be used?",
        15,
        r"\b(accuracy|precision|recall|f1|metric|rmse|mae)\b",
    ),
)


PROJECT_TEMPLATES = {
    "website": WEBSITE_SLOTS,
    "mobile_app": MOBILE_APP_SLOTS,
    "software": SOFTWARE_SLOTS,
    "design": DESIGN_SLOTS,
    "data_ai": DATA_AI_SLOTS,
    "general": (),
}


def get_decision_slots(
    project_type: str,
) -> tuple[DecisionSlot, ...]:

    return COMMON_SLOTS + PROJECT_TEMPLATES.get(
        project_type,
        (),
    )
