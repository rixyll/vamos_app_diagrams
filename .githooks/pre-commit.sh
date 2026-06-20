#!/bin/sh

COUNT=$(git rev-list --count HEAD)
echo "v0.$((COUNT + 1))" > version.txt
git add version.txt