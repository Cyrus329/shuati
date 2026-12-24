'use strict';
(()=>{
 const evidence={
  "BF-MATCH-20261108-9": {
    "pages": [
      166
    ],
    "links": [
      {
        "label": "教材第 166 页",
        "href": "source-papers/blueforest-20261210/page-166.html"
      }
    ],
    "questions": {
      "BF-MATCH-20261108-9-19": {
        "candidateId": "BF-FAST-R-UNKNOWN-P166-Q19",
        "pages": [
          166
        ],
        "originalNumber": 19,
        "images": [
          "source-papers/blueforest-20261210/01.jpg"
        ]
      },
      "BF-MATCH-20261108-9-20": {
        "candidateId": "BF-FAST-R-UNKNOWN-P166-Q20",
        "pages": [
          166
        ],
        "originalNumber": 20,
        "images": [
          "source-papers/blueforest-20261210/01.jpg"
        ]
      }
    }
  },
  "BF-MATCH-20261108-10": {
    "pages": [
      170,
      171
    ],
    "links": [
      {
        "label": "教材第 170 页",
        "href": "source-papers/blueforest-20261210/05.jpg"
      },
      {
        "label": "教材第 171 页",
        "href": "source-papers/blueforest-20261210/06.jpg"
      }
    ],
    "questions": {
      "BF-MATCH-20261108-10-16": {
        "candidateId": "BF-FAST-R-E10-T4-Q16",
        "pages": [
          171
        ],
        "originalNumber": 16,
        "images": [
          "source-papers/blueforest-20261210/06.jpg"
        ]
      },
      "BF-MATCH-20261108-10-17": {
        "candidateId": "BF-FAST-R-E10-T4-Q17",
        "pages": [
          171
        ],
        "originalNumber": 17,
        "images": [
          "source-papers/blueforest-20261210/06.jpg"
        ]
      },
      "BF-MATCH-20261108-10-18": {
        "candidateId": "BF-FAST-R-E10-T4-Q18",
        "pages": [
          171
        ],
        "originalNumber": 18,
        "images": [
          "source-papers/blueforest-20261210/06.jpg"
        ]
      },
      "BF-MATCH-20261108-10-19": {
        "candidateId": "BF-FAST-R-E10-T4-Q19",
        "pages": [
          171
        ],
        "originalNumber": 19,
        "images": [
          "source-papers/blueforest-20261210/06.jpg"
        ]
      },
      "BF-MATCH-20261108-10-20": {
        "candidateId": "BF-FAST-R-E10-T4-Q20",
        "pages": [
          171
        ],
        "originalNumber": 20,
        "images": [
          "source-papers/blueforest-20261210/06.jpg"
        ]
      }
    }
  }
};
 for(const d of window.READING_DATA){
  const batch=evidence[d.id];
  if(!batch)continue;
  d.pages=[...new Set([...(d.pages||[]),...batch.pages])];
  const links=new Map((d.sourceLinks||[]).map(link=>[link.href,link]));
  for(const link of batch.links)links.set(link.href,link);
  d.sourceLinks=[...links.values()];
  for(const q of d.questions){
   if(batch.questions[q.id])q.blueforestPhoto=batch.questions[q.id];
  }
 }
})();
