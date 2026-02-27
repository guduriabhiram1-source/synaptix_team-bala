// frontend/src/components/Common/MatchScoreCard.js
import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

const MatchScoreCard = ({ match }) => {
  const [expanded, setExpanded] = useState(false);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {match.internship.title}
          </h3>
          <p className="text-gray-600">{match.internship.company}</p>
          <div className="flex gap-4 mt-2 text-sm text-gray-500">
            <span>{match.internship.location}</span>
            {match.internship.isRemote && (
              <span className="text-green-600">Remote</span>
            )}
            <span>{match.internship.duration}</span>
          </div>
        </div>

        <div className="text-center">
          <div className={`text-3xl font-bold ${getScoreColor(match.matchScore)}`}>
            {match.matchScore}%
          </div>
          <div className="text-sm text-gray-500">Match Score</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div 
          className={`h-2 rounded-full ${getProgressColor(match.matchScore)}`}
          style={{ width: `${match.matchScore}%` }}
        />
      </div>

      {/* Summary */}
      <p className="text-gray-700 mb-4">{match.explanation.summary}</p>

      {/* Expandable Details */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
      >
        <span>View Detailed Breakdown</span>
        {expanded ? (
          <ChevronUpIcon className="h-5 w-5" />
        ) : (
          <ChevronDownIcon className="h-5 w-5" />
        )}
      </button>

      {expanded && (
        <div className="mt-4 space-y-4">
          {/* Score Breakdown */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Score Breakdown</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ScoreItem label="Skills" score={match.scoreBreakdown.skills} />
              <ScoreItem label="Projects" score={match.scoreBreakdown.projects} />
              <ScoreItem label="Experience" score={match.scoreBreakdown.experience} />
              <ScoreItem label="Certifications" score={match.scoreBreakdown.certifications} />
            </div>
          </div>

          {/* Skills Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Skills Analysis</h4>
            {match.explanation.details.skills.matched.length > 0 && (
              <div className="mb-2">
                <p className="text-sm font-medium text-green-700 mb-1">Matched Skills</p>
                <ul className="list-disc list-inside text-sm text-gray-600">
                  {match.explanation.details.skills.matched.map((skill, index) => (
                    <li key={index}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {match.explanation.details.skills.improvement.length > 0 && (
              <div className="mb-2">
                <p className="text-sm font-medium text-yellow-700 mb-1">Skills to Improve</p>
                <ul className="list-disc list-inside text-sm text-gray-600">
                  {match.explanation.details.skills.improvement.map((skill, index) => (
                    <li key={index}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}

            {match.explanation.details.skills.missing.length > 0 && (
              <div>
                <p className="text-sm font-medium text-red-700 mb-1">Missing Skills</p>
                <ul className="list-disc list-inside text-sm text-gray-600">
                  {match.explanation.details.skills.missing.map((skill, index) => (
                    <li key={index}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Recommendations */}
          {match.explanation.recommendations.length > 0 && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Recommendations</h4>
              <ul className="list-disc list-inside text-sm text-gray-700">
                {match.explanation.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ScoreItem = ({ label, score }) => {
  const getColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="text-center">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-xl font-semibold ${getColor(score)}`}>{score}%</p>
    </div>
  );
};

export default MatchScoreCard;
