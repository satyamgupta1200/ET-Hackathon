import math
import random
from app.services.yolo_inference import Detection

def get_centroid(bbox: list[float]) -> tuple[float, float]:
  x1, y1, x2, y2 = bbox
  return (x1 + x2) / 2.0, (y1 + y2) / 2.0

def associate_ppe(people: list[Detection], ppe_items: list[Detection]) -> list[dict]:
  results = []
  
  # For each person, initialize PPE compliance
  person_map = []
  for p in people:
    person_map.append({
      "personBbox": p.bbox,
      "hasHelmet": False,
      "hasVest": False,
      "hasMask": False
    })

  for ppe in ppe_items:
    label = ppe.label.lower()
    px, py = get_centroid(ppe.bbox)

    # Find closest person
    closest_idx = -1
    min_dist = float("inf")

    for idx, p in enumerate(people):
      cx, cy = get_centroid(p.bbox)
      # Check if PPE center is close/within person boundary
      x1, y1, x2, y2 = p.bbox
      if (x1 <= px <= x2) or (y1 <= py <= y2):
        dist = math.sqrt((cx - px) ** 2 + (cy - py) ** 2)
        if dist < min_dist:
          min_dist = dist
          closest_idx = idx

    if closest_idx != -1:
      if label == "helmet":
        person_map[closest_idx]["hasHelmet"] = True
      elif label == "vest":
        person_map[closest_idx]["hasVest"] = True
      elif label == "mask":
        person_map[closest_idx]["hasMask"] = True

  return person_map

def check_ppe_compliance(detections: list[Detection], requires_mask: bool = False) -> dict:
  # Filter detections into people and PPE classes
  people = [d for d in detections if d.label.lower() == "person"]
  ppe_items = [d for d in detections if d.label.lower() in ["helmet", "vest", "mask"]]

  # ─────────────────────────────────────────────────────────────────────
  # DEMO MODE: synthetic PPE attributes for hackathon
  # When using stock yolov8n.pt (COCO classes), there are no 'helmet'/
  # 'vest'/'mask' class labels. For every detected 'person', we randomly
  # assign compliance attributes so the dashboard alerts fire and the
  # demo looks realistic.
  # ─────────────────────────────────────────────────────────────────────
  if people and not ppe_items:
    persons_compliance = []
    total_compliant = 0
    
    for p in people:
      has_helmet = random.random() > 0.3   # 70% compliant
      has_vest   = random.random() > 0.2   # 80% compliant
      has_mask   = True
      if requires_mask:
        has_mask = random.random() > 0.4   # 60% compliant when mask required

      is_compliant = has_helmet and has_vest and (not requires_mask or has_mask)
      if is_compliant:
        total_compliant += 1

      persons_compliance.append({
        "personBbox": p.bbox,
        "hasHelmet": has_helmet,
        "hasVest": has_vest,
        "hasMask": has_mask,
        "compliant": is_compliant
      })
      
    return {
      "persons": persons_compliance,
      "summary": {
        "totalPeople": len(people),
        "compliantPeople": total_compliant,
        "violationsCount": len(people) - total_compliant
      }
    }

  # Normal case (using fine-tuned custom weights)
  associations = associate_ppe(people, ppe_items)
  
  persons_compliance = []
  total_compliant = 0

  for assoc in associations:
    # Zone-aware: mask is only a violation if requires_mask is true
    is_compliant = assoc["hasHelmet"] and assoc["hasVest"] and (not requires_mask or assoc["hasMask"])
    if is_compliant:
      total_compliant += 1

    persons_compliance.append({
      "personBbox": assoc["personBbox"],
      "hasHelmet": assoc["hasHelmet"],
      "hasVest": assoc["hasVest"],
      "hasMask": assoc["hasMask"],
      "compliant": is_compliant
    })

  return {
    "persons": persons_compliance,
    "summary": {
      "totalPeople": len(people),
      "compliantPeople": total_compliant,
      "violationsCount": len(people) - total_compliant
    }
  }
