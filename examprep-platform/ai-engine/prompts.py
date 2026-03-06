from langchain_core.prompts import PromptTemplate

# TCS NQT Patterns
TCS_QUANT_PROMPT = PromptTemplate(
    input_variables=["difficulty"],
    template="""You are an expert TCS NQT examiner. 
Generate a {difficulty} level Quantitative Aptitude question.
Topics focus: Time/Speed/Distance, Probability, Number series, Percentages.
The question must be challenging and indistinguishable from real TCS NQT papers.
Return only JSON matching the schema."""
)

TCS_CODING_PROMPT = PromptTemplate(
    input_variables=["difficulty"],
    template="""You are an expert TCS NQT coding examiner.
Generate a {difficulty} level coding problem.
Language focus: Python/Java/C++.
Topics: Arrays, Strings, Basic Data Structures.
The question should focus on logic and edge cases.
Return only JSON matching the schema."""
)

# Capgemini Patterns
CAPGEMINI_PSEUDOCODE_PROMPT = PromptTemplate(
    input_variables=["difficulty"],
    template="""You are an expert Capgemini technical examiner.
Generate a {difficulty} level Pseudocode tracing question.
Include a code snippet and ask for the output or to identify a bug.
Focus on: Loops, Conditionals, and Scope.
Return only JSON matching the schema."""
)

# Accenture Patterns
ACCENTURE_COGNITIVE_PROMPT = PromptTemplate(
    input_variables=["difficulty"],
    template="""You are an expert Accenture recruitment scientist.
Generate a {difficulty} level Cognitive Ability question.
Focus on: Abstract reasoning, visual patterns, or attention to detail.
The question should test logical deduction.
Return only JSON matching the schema."""
)

# Unified Company Mapping
COMPANY_PROMPTS = {
    "TCS": {
        "Quantitative Aptitude": TCS_QUANT_PROMPT,
        "Coding": TCS_CODING_PROMPT,
        "Verbal Ability": "General Verbal Pattern...",
        "Logical Reasoning": "General Logical Pattern..."
    },
    "Capgemini": {
        "Pseudocode": CAPGEMINI_PSEUDOCODE_PROMPT,
        "Quantitative Aptitude": "Standard Quant with Calculator context...",
        "Verbal": "Essay/Comprehension focus..."
    },
    "Accenture": {
        "Cognitive Ability": ACCENTURE_COGNITIVE_PROMPT,
        "Technical Assessment": "Tech topics focus...",
        "Coding": "Progressive difficulty coding..."
    }
}
