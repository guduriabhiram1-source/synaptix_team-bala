// backend/services/matchingService.js
class MatchingService {
  constructor() {
    this.weights = {
      skills: 0.40,
      projects: 0.25,
      experience: 0.20,
      certifications: 0.15
    };
  }

  calculateMatchScore(student, internship) {
    const skillScore = this.calculateSkillMatch(student.skills, internship.requiredSkills);
    const projectScore = this.calculateProjectRelevance(student.projects, internship);
    const experienceScore = this.calculateExperienceScore(student.experience, internship.minimumExperience);
    const certificationScore = this.calculateCertificationScore(student.certifications, internship.preferredCertifications);

    const totalScore = (
      skillScore * this.weights.skills +
      projectScore * this.weights.projects +
      experienceScore * this.weights.experience +
      certificationScore * this.weights.certifications
    );

    return {
      totalScore: Math.round(totalScore),
      breakdown: {
        skills: Math.round(skillScore),
        projects: Math.round(projectScore),
        experience: Math.round(experienceScore),
        certifications: Math.round(certificationScore)
      }
    };
  }

  calculateSkillMatch(studentSkills, requiredSkills) {
    if (!requiredSkills || requiredSkills.length === 0) return 100;
    if (!studentSkills || studentSkills.length === 0) return 0;

    let totalScore = 0;
    let totalWeight = 0;

    requiredSkills.forEach(reqSkill => {
      const studentSkill = studentSkills.find(s => 
        s.name.toLowerCase() === reqSkill.name.toLowerCase()
      );

      const weight = this.getSkillWeight(reqSkill.importance);
      totalWeight += weight;

      if (studentSkill) {
        const proficiencyRatio = Math.min(
          studentSkill.proficiency / reqSkill.minimumProficiency,
          1.5
        );
        totalScore += proficiencyRatio * 100 * weight;
      }
    });

    return totalWeight > 0 ? totalScore / totalWeight : 0;
  }

  getSkillWeight(importance) {
    const weights = {
      'required': 1.0,
      'preferred': 0.7,
      'nice-to-have': 0.3
    };
    return weights[importance] || 0.5;
  }

  calculateProjectRelevance(projects, internship) {
    if (!projects || projects.length === 0) return 0;

    let maxRelevanceScore = 0;
    const requiredSkillNames = internship.requiredSkills.map(s => s.name.toLowerCase());

    projects.forEach(project => {
      let relevanceScore = 0;
      
      // Check technology overlap
      const techOverlap = project.technologies.filter(tech => 
        requiredSkillNames.includes(tech.toLowerCase())
      ).length;
      
      relevanceScore += (techOverlap / Math.max(requiredSkillNames.length, 1)) * 50;
      
      // Check if project skills match
      if (project.relevantSkills) {
        const skillOverlap = project.relevantSkills.filter(skill =>
          requiredSkillNames.includes(skill.toLowerCase())
        ).length;
        relevanceScore += (skillOverlap / Math.max(requiredSkillNames.length, 1)) * 50;
      }
      
      maxRelevanceScore = Math.max(maxRelevanceScore, relevanceScore);
    });

    return Math.min(maxRelevanceScore, 100);
  }

  calculateExperienceScore(experiences, minimumExperience) {
    if (!minimumExperience || minimumExperience === 0) return 100;
    
    const totalMonths = this.calculateTotalExperienceMonths(experiences);
    const cappedMonths = Math.min(totalMonths, minimumExperience * 2);
    
    return Math.min((cappedMonths / minimumExperience) * 100, 100);
  }

  calculateTotalExperienceMonths(experiences) {
    if (!experiences || experiences.length === 0) return 0;
    
    return experiences.reduce((total, exp) => {
      const months = this.parseDuration(exp.duration);
      return total + months;
    }, 0);
  }

  parseDuration(duration) {
    if (!duration) return 0;
    
    const monthMatch = duration.match(/(\d+)\s*month/i);
    const yearMatch = duration.match(/(\d+)\s*year/i);
    
    let months = 0;
    if (monthMatch) months += parseInt(monthMatch[1]);
    if (yearMatch) months += parseInt(yearMatch[1]) * 12;
    
    return months;
  }

  calculateCertificationScore(certifications, preferredCertifications) {
    if (!preferredCertifications || preferredCertifications.length === 0) return 100;
    if (!certifications || certifications.length === 0) return 0;

    const matchedCerts = certifications.filter(cert =>
      preferredCertifications.some(pref =>
        cert.name.toLowerCase().includes(pref.toLowerCase())
      )
    );

    return Math.min((matchedCerts.length / preferredCertifications.length) * 100, 100);
  }

  generateExplanation(student, internship, scores) {
    const explanation = {
      summary: this.generateSummary(scores.totalScore),
      details: {
        skills: this.explainSkillMatch(student.skills, internship.requiredSkills, scores.breakdown.skills),
        projects: this.explainProjectRelevance(student.projects, internship, scores.breakdown.projects),
        experience: this.explainExperience(student.experience, internship.minimumExperience, scores.breakdown.experience),
        certifications: this.explainCertifications(student.certifications, internship.preferredCertifications, scores.breakdown.certifications)
      },
      recommendations: this.generateRecommendations(student, internship, scores)
    };

    return explanation;
  }

  generateSummary(totalScore) {
    if (totalScore >= 80) {
      return "Excellent match! Your profile strongly aligns with the requirements.";
    } else if (totalScore >= 60) {
      return "Good match! You meet most of the key requirements.";
    } else if (totalScore >= 40) {
      return "Fair match. You have some relevant skills but could strengthen certain areas.";
    } else {
      return "Limited match. Consider developing more relevant skills for this role.";
    }
  }

  explainSkillMatch(studentSkills, requiredSkills, score) {
    const matched = [];
    const missing = [];
    const improvement = [];

    requiredSkills.forEach(reqSkill => {
      const studentSkill = studentSkills.find(s =>
        s.name.toLowerCase() === reqSkill.name.toLowerCase()
      );

      if (studentSkill) {
        if (studentSkill.proficiency >= reqSkill.minimumProficiency) {
          matched.push(`✓ ${reqSkill.name} (${studentSkill.proficiency}/10 meets requirement of ${reqSkill.minimumProficiency}/10)`);
        } else {
          improvement.push(`⚠ ${reqSkill.name} (${studentSkill.proficiency}/10, needs ${reqSkill.minimumProficiency}/10)`);
        }
      } else {
        missing.push(`✗ ${reqSkill.name} (Required: ${reqSkill.minimumProficiency}/10)`);
      }
    });

    return {
      score,
      matched,
      missing,
      improvement,
      summary: `Matched ${matched.length}/${requiredSkills.length} required skills`
    };
  }

  explainProjectRelevance(projects, internship, score) {
    const relevantProjects = [];
    const requiredSkillNames = internship.requiredSkills.map(s => s.name.toLowerCase());

    projects.forEach(project => {
      const matchingTechs = project.technologies.filter(tech =>
        requiredSkillNames.includes(tech.toLowerCase())
      );

      if (matchingTechs.length > 0) {
        relevantProjects.push({
          title: project.title,
          matchingSkills: matchingTechs
        });
      }
    });

    return {
      score,
      relevantProjects,
      summary: `${relevantProjects.length} relevant project(s) found`
    };
  }

  explainExperience(experiences, minimumExperience, score) {
    const totalMonths = this.calculateTotalExperienceMonths(experiences);
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    return {
      score,
      totalExperience: `${years} year(s) ${months} month(s)`,
      requirement: `${minimumExperience} months minimum`,
      meets: totalMonths >= minimumExperience
    };
  }

  explainCertifications(certifications, preferredCertifications, score) {
    const matched = [];
    
    if (preferredCertifications && certifications) {
      certifications.forEach(cert => {
        const matches = preferredCertifications.filter(pref =>
          cert.name.toLowerCase().includes(pref.toLowerCase())
        );
        if (matches.length > 0) {
          matched.push(cert.name);
        }
      });
    }

    return {
      score,
      matched,
      summary: preferredCertifications ? 
        `${matched.length}/${preferredCertifications.length} preferred certification(s)` :
        'No specific certifications required'
    };
  }

  generateRecommendations(student, internship, scores) {
    const recommendations = [];

    if (scores.breakdown.skills < 60) {
      const missingSkills = internship.requiredSkills
        .filter(reqSkill => !student.skills.find(s => 
          s.name.toLowerCase() === reqSkill.name.toLowerCase()
        ))
        .map(s => s.name);
      
      if (missingSkills.length > 0) {
        recommendations.push(`Consider learning: ${missingSkills.join(', ')}`);
      }
    }

    if (scores.breakdown.projects < 50) {
      recommendations.push('Build more projects using the required technologies');
    }

    if (scores.breakdown.experience < 50 && internship.minimumExperience > 0) {
      recommendations.push('Gain more relevant experience through internships or freelance work');
    }

    return recommendations;
  }
}

module.exports = new MatchingService();
