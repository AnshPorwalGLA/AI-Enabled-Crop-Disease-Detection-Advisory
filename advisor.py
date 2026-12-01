ADVISORY = {
    "Tomato___Early_blight": {
        "crop": "Tomato", "disease": "Early blight",
        "symptoms": "Brown spots, often with concentric rings, on older leaves; yellowing may occur around spots.",
        "actions": [
            "Remove badly affected leaves and dispose of them away from the field.",
            "Water near the soil; avoid wetting foliage, especially in the evening.",
            "Keep adequate spacing and remove plant debris after harvest.",
            "Ask a local agriculture officer about a locally registered fungicide if the disease is spreading."
        ],
        "prevention": ["Rotate crops where practical.", "Use healthy seedlings.", "Avoid overhead irrigation."]
    },
    "Tomato___Late_blight": {
        "crop": "Tomato", "disease": "Late blight",
        "symptoms": "Water-soaked irregular leaf patches that may turn brown; white growth can appear in humid conditions.",
        "actions": [
            "Isolate and remove severely affected plant material.",
            "Avoid handling wet plants and reduce leaf wetness.",
            "Seek prompt local agricultural advice because this disease can spread rapidly.",
            "Use only locally registered products as directed on their labels."
        ],
        "prevention": ["Use disease-free planting material.", "Improve airflow.", "Monitor after cool, wet weather."]
    },
    "Potato___Early_blight": {
        "crop": "Potato", "disease": "Early blight",
        "symptoms": "Dark brown circular leaf lesions, sometimes with target-like rings, commonly on older leaves.",
        "actions": [
            "Remove badly infected leaves where practical.",
            "Avoid water stress and maintain balanced crop nutrition.",
            "Do not leave infected crop debris in the field.",
            "Consult a local expert before choosing a crop-protection product."
        ],
        "prevention": ["Rotate with non-host crops.", "Use healthy seed tubers.", "Maintain suitable plant spacing."]
    },
    "Potato___Late_blight": {
        "crop": "Potato", "disease": "Late blight",
        "symptoms": "Rapidly expanding dark lesions on leaves; white growth may occur on leaf undersides in humid weather.",
        "actions": [
            "Get prompt confirmation from an agriculture officer.",
            "Remove severely affected plants only where advised and safe to do so.",
            "Avoid moving infected foliage through healthy fields.",
            "Use only locally approved products and follow label instructions."
        ],
        "prevention": ["Plant healthy certified seed.", "Monitor during cool, humid weather.", "Destroy volunteer potato plants."]
    },
    "Apple___Apple_scab": {
        "crop": "Apple", "disease": "Apple scab",
        "symptoms": "Olive-green to dark scabby spots on leaves or fruit; leaves may distort or fall.",
        "actions": [
            "Collect and dispose of fallen infected leaves.",
            "Prune for good airflow where appropriate.",
            "Ask a local horticulture expert about preventive management for your region."
        ],
        "prevention": ["Use resistant varieties where available.", "Maintain orchard sanitation.", "Monitor new growth."]
    },
    "healthy": {
        "crop": "Unknown", "disease": "No disease detected",
        "symptoms": "The model did not identify one of its supported disease classes in this image.",
        "actions": ["Continue regular crop monitoring.", "Retake photos if symptoms are visible.", "A healthy prediction does not rule out every plant problem."],
        "prevention": ["Use clean irrigation water.", "Maintain balanced nutrition.", "Inspect crops regularly."]
    }
}

def get_advisory(class_name, language="en"):
    item = ADVISORY.get(class_name)
    if not item:
        crop, _, disease = class_name.partition("___")
        item = {
            "crop": crop.replace("_", " ") if crop else "Unknown",
            "disease": disease.replace("_", " ") if disease else "Unclassified condition",
            "symptoms": "The model detected a class for which detailed local guidance is not configured.",
            "actions": ["Do not apply chemicals based only on this prediction.", "Take clear photos of both sides of leaves.", "Contact your local Krishi Vigyan Kendra (KVK) or agriculture officer for confirmation."],
            "prevention": ["Monitor the crop regularly.", "Use clean tools and healthy planting material."]
        }
    result = {**item, "language": language}
    if language == "hi":
        result["notice"] = "यह सामान्य जानकारी है। दवा और मात्रा का निर्णय स्थानीय कृषि विशेषज्ञ तथा उत्पाद के लेबल से पुष्टि करके ही लें।"
    else:
        result["notice"] = "General guidance only. Confirm diagnosis and any product/dose with a local agricultural expert and the product label."
    return result
